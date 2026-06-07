/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package com.example.Paciente1;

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
@RequestMapping("/paciente")
@CrossOrigin(origins = "http://localhost:5173")
public class ControlPaciente {

    @Autowired
    private ServicioPaciente serv;

    @PostMapping("/grabar")
    public Paciente grabar(@RequestBody Paciente p) {
        return serv.grabar(p);
    }

    @GetMapping("/listar")
    public List<Paciente> listar() {
        return serv.listar();
    }

    @GetMapping("/buscar/{id}")
    public Paciente buscar(@PathVariable Long id) {
        return serv.buscar(id);
    }
    
     @DeleteMapping("/quitar/{id}")
    public void quitar(@PathVariable Long id) {
        serv.quitar(id);
    }
    
}
