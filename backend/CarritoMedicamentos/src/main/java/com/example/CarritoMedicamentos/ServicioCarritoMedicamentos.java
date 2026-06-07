/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package com.example.CarritoMedicamentos;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

/**
 *
 * @author Wiener
 */
@Service
public class ServicioCarritoMedicamentos {

    @Autowired
    private RepositorioLineaMedicamento repo;

    @Autowired
    private RestTemplate rest;

    public LineaMedicamento agregar(LineaMedicamento l) {
        return repo.save(l);
    }

    public void quitar(Long id) {
        repo.deleteById(id);
    }

    public List<LineaMedicamento> listar() {
        return repo.findAll();
    }

    // =============================
    // DETALLE POR RECETA (YA TENÍAS)
    // =============================
    public DetalleRecetaDTO detalle(Long recetaId) {

        RecetaDTO receta = rest.getForObject(
                "http://localhost:8092/receta/buscar/" + recetaId,
                RecetaDTO.class);

        MedicoDTO medico = rest.getForObject(
                "http://localhost:8084/medico/buscar/" + receta.getMedicoId(),
                MedicoDTO.class);

        List<DetalleMedicamentoDTO> lista = new ArrayList<>();

        for (LineaMedicamento lm : repo.findByRecetaId(recetaId)) {

            MedicamentoDTO med = rest.getForObject(
                    "http://localhost:8094/medicamento/buscar/" + lm.getMedicamentoId(),
                    MedicamentoDTO.class);

            DetalleMedicamentoDTO d = new DetalleMedicamentoDTO();
            d.setIdMedicamento(lm.getMedicamentoId());
            d.setNombre(med.getNombre());
            d.setPresentacion(med.getPresentacion());
            d.setConcentracion(med.getConcentracion());
            d.setCantidad(lm.getCantidad());
            d.setDosis(lm.getDosis());
            d.setDuracion(lm.getDuracion());

            lista.add(d);
        }

        DetalleRecetaDTO dto = new DetalleRecetaDTO();
        dto.setReceta(receta);
        dto.setMedico(medico);
        dto.setMedicamentos(lista);

        return dto;
    }

    // =============================
    // ⭐ NUEVO: DETALLE DE TODAS LAS RECETAS
    // =============================
    public List<DetalleRecetaDTO> detalleTodos() {

        List<LineaMedicamento> lineas = repo.findAll();

        Map<Long, List<LineaMedicamento>> agrupado
                = lineas.stream()
                        .collect(Collectors.groupingBy(LineaMedicamento::getRecetaId));

        List<DetalleRecetaDTO> resultado = new ArrayList<>();

        for (Long recetaId : agrupado.keySet()) {

            RecetaDTO receta = rest.getForObject(
                    "http://localhost:8092/receta/buscar/" + recetaId,
                    RecetaDTO.class);

            MedicoDTO medico = rest.getForObject(
                    "http://localhost:8084/medico/buscar/" + receta.getMedicoId(),
                    MedicoDTO.class);

            List<DetalleMedicamentoDTO> meds = new ArrayList<>();

            for (LineaMedicamento lm : agrupado.get(recetaId)) {

                MedicamentoDTO med = rest.getForObject(
                        "http://localhost:8094/medicamento/buscar/" + lm.getMedicamentoId(),
                        MedicamentoDTO.class);

                DetalleMedicamentoDTO d = new DetalleMedicamentoDTO();
                d.setIdMedicamento(lm.getMedicamentoId());
                d.setNombre(med.getNombre());
                d.setPresentacion(med.getPresentacion());
                d.setConcentracion(med.getConcentracion());
                d.setCantidad(lm.getCantidad());
                d.setDosis(lm.getDosis());
                d.setDuracion(lm.getDuracion());

                meds.add(d);
            }

            DetalleRecetaDTO dto = new DetalleRecetaDTO();
            dto.setReceta(receta);
            dto.setMedico(medico);
            dto.setMedicamentos(meds);

            resultado.add(dto);
        }

        return resultado;
    }
}
