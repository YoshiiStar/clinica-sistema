/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package com.example.AtencionMedica;

import java.util.ArrayList;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import org.springframework.web.client.RestTemplate;

/**
 *
 * @author Wiener
 */
@Service
public class ServicioAtencion {

   @Autowired
    private AtencionRepository repo;

    @Autowired
    private RestTemplate rest;


    public AtencionMedica grabar(AtencionMedica a) {
        return repo.save(a);
    }

    public List<AtencionMedica> listar() {
        return repo.findAll();
    }

    public AtencionMedica buscar(Long id) {
        return repo.findById(id).orElse(null);
    }
    
     public void eliminar(Long id) {
        repo.deleteById(id);
    }

    
    public DetalleAtencionDTO detalle(Long id) {

        AtencionMedica at = repo.findById(id).orElse(null);
        if (at == null) return null;

        CitaDTO cita = rest.getForObject(
            "http://localhost:8089/cita/buscar/" + at.getCitaId(),
            CitaDTO.class
        );

        PacienteDTO paciente = rest.getForObject(
            "http://localhost:8088/paciente/buscar/" + cita.getPacienteId(),
            PacienteDTO.class
        );

        MedicoDTO medico = rest.getForObject(
            "http://localhost:8084/medico/buscar/" + at.getMedicoId(),
            MedicoDTO.class
        );

        DetalleAtencionDTO dto = new DetalleAtencionDTO();
        dto.setAtencion(at);
        dto.setCita(cita);
        dto.setPaciente(paciente);
        dto.setMedico(medico);

        return dto;
    }

    
    public List<DetalleAtencionDTO> detalleTodos() {

        List<DetalleAtencionDTO> lista = new ArrayList<>();

        for (AtencionMedica at : repo.findAll()) {

            CitaDTO cita = rest.getForObject(
                "http://localhost:8089/cita/buscar/" + at.getCitaId(),
                CitaDTO.class
            );

            PacienteDTO paciente = rest.getForObject(
                "http://localhost:8088/paciente/buscar/" + cita.getPacienteId(),
                PacienteDTO.class
            );

            MedicoDTO medico = rest.getForObject(
                "http://localhost:8084/medico/buscar/" + at.getMedicoId(),
                MedicoDTO.class
            );

            DetalleAtencionDTO dto = new DetalleAtencionDTO();
            dto.setAtencion(at);
            dto.setCita(cita);
            dto.setPaciente(paciente);
            dto.setMedico(medico);

            lista.add(dto);
        }

        return lista;
    }
}
