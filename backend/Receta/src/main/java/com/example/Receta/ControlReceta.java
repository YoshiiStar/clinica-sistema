/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package com.example.Receta;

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
@RequestMapping("/receta")
@CrossOrigin(origins = "http://localhost:5173")
public class ControlReceta {

    @Autowired
    private ServicioReceta serv;

    @PostMapping("/grabar")
    public Receta grabar(@RequestBody Receta r) {
        return serv.grabar(r);
    }

    @GetMapping("/listar")
    public List<Receta> listar() {
        return serv.listar();
    }

    @GetMapping("/buscar/{id}")
    public Receta buscar(@PathVariable Long id) {
        return serv.buscar(id);
    }

    @DeleteMapping("/quitar/{id}")
    public void quitar(@PathVariable Long id) {
        serv.quitar(id);
    }
}
