/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package com.example.CarritoPeriodo;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.List;
import org.springframework.web.bind.annotation.CrossOrigin;

/**
 *
 * @author Wiener
 */
@RestController
@RequestMapping("/carritoperiodo")
@CrossOrigin(origins = "http://localhost:5173")
public class ControlCarritoPeriodo {

    @Autowired
    private ServicioCarritoPeriodo servicio;

    @PostMapping("/agregar")
    public LineaPeriodo agregar(@RequestBody LineaPeriodo l) {
        return servicio.agregar(l);
    }

    @DeleteMapping("/quitar/{id}")
    public void quitar(@PathVariable Long id) {
        servicio.quitar(id);
    }

    @GetMapping("/listar")
    public List<LineaPeriodo> listar() {
        return servicio.listar();
    }

    // 🔹 Detalle de un solo horario
    @GetMapping("/detalle/{idHorario}")
    public DetalleHorarioDTO detalle(@PathVariable Long idHorario) {
        return servicio.detalle(idHorario);
    }

    // ⭐ NUEVO: Detalle de TODOS los horarios
    @GetMapping("/detalle")
    public List<DetalleHorarioDTO> detalleTodos() {
        return servicio.detalleTodos();
    }

}
