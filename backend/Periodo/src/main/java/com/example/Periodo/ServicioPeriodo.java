/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package com.example.Periodo;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

/**
 *
 * @author Wiener
 */
@Service
public class ServicioPeriodo {

    @Autowired
    private RepositorioPeriodo repo;

    public Periodo grabar(Periodo p) {
        return repo.save(p);
    }

    public List<Periodo> listar() {
        return repo.findAll();
    }

    public Periodo buscar(Long id) {
        return repo.findById(id).orElse(null);
    }
    
    public void quitar(Long id) {
        repo.deleteById(id);
    }
    
}
