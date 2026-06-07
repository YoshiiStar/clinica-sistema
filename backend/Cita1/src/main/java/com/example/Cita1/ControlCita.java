/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package com.example.Cita1;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.List;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;

/**
 *
 * @author Wiener
 */
@RestController
@RequestMapping("/cita")
@CrossOrigin(origins = "http://localhost:5173")
public class ControlCita {

    @Autowired
    private ServicioCita serv;

    @PostMapping("/grabar")
    public Cita grabar(@RequestBody Cita c) {
        return serv.grabar(c);
    }

    @GetMapping("/listar")
    public List<Cita> listar() {
        return serv.listar();
    }

    @GetMapping("/buscar/{id}")
    public Cita buscar(@PathVariable Long id) {
        return serv.buscar(id);
    }

    @DeleteMapping("/quitar/{id}")
    public void quitar(@PathVariable Long id) {
        serv.quitar(id);
    }

    // 🔥 DETALLE INDIVIDUAL
    @GetMapping("/detalle/{id}")
    public DetalleCitaDTO detalle(@PathVariable Long id) {
        return serv.detalle(id);
    }

    // 🔥 DETALLE TODOS
    @GetMapping("/detalle")
    public List<DetalleCitaDTO> detalleTodos() {
        return serv.detalleTodos();
    }
}
