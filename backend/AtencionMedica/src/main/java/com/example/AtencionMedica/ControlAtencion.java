/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package com.example.AtencionMedica;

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
@RequestMapping("/atencion")
@CrossOrigin(origins = "http://localhost:5173")
public class ControlAtencion {

    @Autowired
    private ServicioAtencion serv;

    @PostMapping("/grabar")
    public AtencionMedica grabar(@RequestBody AtencionMedica a) {
        return serv.grabar(a);
    }

    @GetMapping("/listar")
    public List<AtencionMedica> listar() {
        return serv.listar();
    }

    @GetMapping("/buscar/{id}")
    public AtencionMedica buscar(@PathVariable Long id) {
        return serv.buscar(id);
    }

    @DeleteMapping("/eliminar/{id}")
    public void eliminar(@PathVariable Long id) {
        serv.eliminar(id);
    }

    @GetMapping("/detalle/{id}")
    public DetalleAtencionDTO detalle(@PathVariable Long id) {
        return serv.detalle(id);
    }

    @GetMapping("/detalle")
    public List<DetalleAtencionDTO> detalleTodos() {
        return serv.detalleTodos();
    }

}
