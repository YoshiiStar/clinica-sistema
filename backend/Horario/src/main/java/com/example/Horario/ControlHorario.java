/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package com.example.Horario;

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
@RequestMapping("/horario")
@CrossOrigin(origins = "http://localhost:5173")
public class ControlHorario {
@Autowired
    private ServicioHorario serv;

    @PostMapping("/grabar")
    public Horario grabar(@RequestBody Horario h) {
        return serv.grabar(h);
    }

    @GetMapping("/listar")
    public List<Horario> listar() {
        return serv.listar();
    }

    @GetMapping("/buscar/{id}")
    public Horario buscar(@PathVariable Long id) {
        return serv.buscar(id);
    }
    
    @DeleteMapping("/quitar/{id}")
    public void quitar(@PathVariable Long id) {
        serv.quitar(id);
    }
}
