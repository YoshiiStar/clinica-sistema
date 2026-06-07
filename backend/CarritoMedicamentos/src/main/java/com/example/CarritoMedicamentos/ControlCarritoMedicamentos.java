/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package com.example.CarritoMedicamentos;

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
@RequestMapping("/carritomedicamentos")
@CrossOrigin(origins = "http://localhost:5173")
public class ControlCarritoMedicamentos {

    @Autowired
    private ServicioCarritoMedicamentos serv;

    @PostMapping("/agregar")
    public LineaMedicamento agregar(@RequestBody LineaMedicamento l) {
        return serv.agregar(l);
    }

    @DeleteMapping("/quitar/{id}")
    public void quitar(@PathVariable Long id) {
        serv.quitar(id);
    }

    @GetMapping("/listar")
    public List<LineaMedicamento> listar() {
        return serv.listar();
    }

    // 🔹 DETALLE POR ID
    @GetMapping("/detalle/{recetaId}")
    public DetalleRecetaDTO detalle(@PathVariable Long recetaId) {
        return serv.detalle(recetaId);
    }

    // ⭐ DETALLE DE TODOS
    @GetMapping("/detalle")
    public List<DetalleRecetaDTO> detalleTodos() {
        return serv.detalleTodos();
    }

}
