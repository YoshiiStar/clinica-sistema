/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package com.example.demo;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

/**
 *
 * @author Wiener
 */
@Service
public class ServicioMedico {
@Autowired
    private RepositorioMedico repo;

    public List<Medico> listar() {
        return repo.findAll();
    }

    public Medico grabar(Medico m) {
        return repo.save(m);
    }

    public Medico buscar(Long id) {
        return repo.findById(id).orElse(null);
    }
    
    public void quitar(Long id) {
        repo.deleteById(id);
    }
}
