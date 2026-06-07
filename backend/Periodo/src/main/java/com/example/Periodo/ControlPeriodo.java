/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package com.example.Periodo;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.List;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;

/**
 *
 * @author Wiener
 */

@RestController
@RequestMapping("/periodo")
@CrossOrigin(origins = "http://localhost:5173")
public class ControlPeriodo {

    @Autowired
    private ServicioPeriodo serv;

    @PostMapping("/grabar")
    public Periodo grabar(@RequestBody Periodo p) {
        return serv.grabar(p);
    }

    @GetMapping("/listar")
    public List<Periodo> listar() {
        return serv.listar();
    }

    @GetMapping("/buscar/{id}")
    public Periodo buscar(@PathVariable Long id) {
        return serv.buscar(id);
    }
    
      @DeleteMapping("/quitar/{id}")
    public void quitar(@PathVariable Long id) {
        serv.quitar(id);
    }
    
}
