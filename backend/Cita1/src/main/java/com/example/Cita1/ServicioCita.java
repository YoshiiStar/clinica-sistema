/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package com.example.Cita1;

import java.util.ArrayList;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

/**
 *
 * @author Wiener
 */
@Service
public class ServicioCita {

  @Autowired
    private CitaRepository repo;

    @Autowired
    private RestTemplate rest;

    public Cita grabar(Cita c) {
        return repo.save(c);
    }

    public List<Cita> listar() {
        return repo.findAll();
    }

    public Cita buscar(Long id) {
        return repo.findById(id).orElse(null);
    }

    public void quitar(Long id) {
        repo.deleteById(id);
    }

    // ===============================
    // DETALLE INDIVIDUAL
    // ===============================
    public DetalleCitaDTO detalle(Long id) {

        Cita cita = repo.findById(id).orElse(null);
        if (cita == null) return null;

        return construirDetalle(cita);
    }

    // ===============================
    // DETALLE TODOS
    // ===============================
    public List<DetalleCitaDTO> detalleTodos() {

        List<DetalleCitaDTO> lista = new ArrayList<>();

        for (Cita cita : repo.findAll()) {
            lista.add(construirDetalle(cita));
        }

        return lista;
    }

    // ===============================
    // MÉTODO CENTRAL
    // ===============================
    private DetalleCitaDTO construirDetalle(Cita cita) {

        DetalleCitaDTO dto = new DetalleCitaDTO();
        dto.setCita(cita);

        // PACIENTE
        try {
            PacienteDTO paciente = rest.getForObject(
                "http://localhost:8088/paciente/buscar/" + cita.getPacienteId(),
                PacienteDTO.class
            );
            dto.setPaciente(paciente);
        } catch (Exception e) {
            dto.setPaciente(null);
        }

        // HORARIO
        HorarioDTO horario = null;
        try {
            horario = rest.getForObject(
                "http://localhost:8086/horario/buscar/" + cita.getHorarioId(),
                HorarioDTO.class
            );
            dto.setHorario(horario);
        } catch (Exception e) {
            dto.setHorario(null);
        }

        if (horario != null) {

            // MEDICO
            try {
                MedicoDTO medico = rest.getForObject(
                    "http://localhost:8084/medico/buscar/" + horario.getMedicoId(),
                    MedicoDTO.class
                );
                dto.setMedico(medico);
            } catch (Exception e) {
                dto.setMedico(null);
            }

            // 🔥 PERIODO DESDE CARRITO PERIODO
            try {

                DetalleHorarioDTO detalleHorario = rest.getForObject(
                    "http://localhost:8087/carritoperiodo/detalle/" + horario.getId(),
                    DetalleHorarioDTO.class
                );

                if (detalleHorario != null &&
                    detalleHorario.getPeriodos() != null &&
                    !detalleHorario.getPeriodos().isEmpty()) {

                    DetallePeriodoDTO dp = detalleHorario.getPeriodos().get(0);

                    PeriodoDTO periodo = new PeriodoDTO();
                    periodo.setId(dp.getIdPeriodo());
                    periodo.setHoraInicio(dp.getHoraInicio());
                    periodo.setHoraFin(dp.getHoraFin());

                    dto.setPeriodo(periodo);
                }

            } catch (Exception e) {
                dto.setPeriodo(null);
            }
        }

        return dto;
    }

}
