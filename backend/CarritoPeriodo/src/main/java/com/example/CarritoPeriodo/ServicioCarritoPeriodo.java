/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package com.example.CarritoPeriodo;

import java.util.ArrayList;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.web.client.RestTemplate;

/**
 *
 * @author Wiener
 */
@Service
public class ServicioCarritoPeriodo {

    @Autowired
    private RepositorioLineaPeriodo repo;

    @Autowired
    private RestTemplate rest;

    // ===============================
    // CRUD BÁSICO
    // ===============================

    public LineaPeriodo agregar(LineaPeriodo l) {
        return repo.save(l);
    }

    public void quitar(Long id) {
        repo.deleteById(id);
    }

    public List<LineaPeriodo> listar() {
        return repo.findAll();
    }

    // ===============================
    // DETALLE POR UN HORARIO (YA LO TENÍAS)
    // ===============================

    public DetalleHorarioDTO detalle(Long idHorario) {

        HorarioDTO horario = rest.getForObject(
                "http://localhost:8086/horario/buscar/" + idHorario,
                HorarioDTO.class
        );

        MedicoDTO medico = rest.getForObject(
                "http://localhost:8084/medico/buscar/" + horario.getMedicoId(),
                MedicoDTO.class
        );

        List<DetallePeriodoDTO> periodos = new ArrayList<>();

        for (LineaPeriodo lp : repo.findByIdHorario(idHorario)) {

            PeriodoDTO p = rest.getForObject(
                    "http://localhost:8085/periodo/buscar/" + lp.getIdPeriodo(),
                    PeriodoDTO.class
            );

            DetallePeriodoDTO d = new DetallePeriodoDTO();
            d.setIdPeriodo(lp.getIdPeriodo());
            d.setHoraInicio(p.getHoraInicio());
            d.setHoraFin(p.getHoraFin());
            d.setEstado(lp.isEstado());

            periodos.add(d);
        }

        DetalleHorarioDTO dto = new DetalleHorarioDTO();
        dto.setHorario(horario);
        dto.setMedico(medico);
        dto.setPeriodos(periodos);

        return dto;
    }

    // ===============================
    // ⭐ NUEVO: DETALLE DE TODOS LOS HORARIOS
    // ===============================

    public List<DetalleHorarioDTO> detalleTodos() {

        List<LineaPeriodo> lineas = repo.findAll();

        // Agrupar por idHorario
        Map<Long, List<LineaPeriodo>> agrupado =
                lineas.stream()
                        .collect(Collectors.groupingBy(LineaPeriodo::getIdHorario));

        List<DetalleHorarioDTO> resultado = new ArrayList<>();

        for (Long idHorario : agrupado.keySet()) {

            // Horario
            HorarioDTO horario = rest.getForObject(
                    "http://localhost:8086/horario/buscar/" + idHorario,
                    HorarioDTO.class
            );

            // Médico
            MedicoDTO medico = rest.getForObject(
                    "http://localhost:8084/medico/buscar/" + horario.getMedicoId(),
                    MedicoDTO.class
            );

            // Periodos
            List<DetallePeriodoDTO> periodos = new ArrayList<>();

            for (LineaPeriodo lp : agrupado.get(idHorario)) {

                PeriodoDTO p = rest.getForObject(
                        "http://localhost:8085/periodo/buscar/" + lp.getIdPeriodo(),
                        PeriodoDTO.class
                );

                DetallePeriodoDTO d = new DetallePeriodoDTO();
                d.setIdPeriodo(lp.getIdPeriodo());
                d.setHoraInicio(p.getHoraInicio());
                d.setHoraFin(p.getHoraFin());
                d.setEstado(lp.isEstado());

                periodos.add(d);
            }

            DetalleHorarioDTO dto = new DetalleHorarioDTO();
            dto.setHorario(horario);
            dto.setMedico(medico);
            dto.setPeriodos(periodos);

            resultado.add(dto);
        }

        return resultado;
    }
}
