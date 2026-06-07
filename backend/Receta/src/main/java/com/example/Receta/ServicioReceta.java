/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package com.example.Receta;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

/**
 *
 * @author Wiener
 */
@Service
public class ServicioReceta {

    @Autowired
    private RepositorioReceta repo;

    public Receta grabar(Receta r) {
        return repo.save(r);
    }

    public List<Receta> listar() {
        return repo.findAll();
    }

    public Receta buscar(Long id) {
        return repo.findById(id).orElse(null);
    }

    public void quitar(Long id) {
        repo.deleteById(id);
    }
}
