/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package com.example.Paciente1;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

/**
 *
 * @author Wiener
 */
@Service
public class ServicioPaciente {

    @Autowired
    private PacienteRepository repo;

    public Paciente grabar(Paciente p) {
        return repo.save(p);
    }

    public List<Paciente> listar() {
        return repo.findAll();
    }

    public Paciente buscar(Long id) {
        return repo.findById(id).orElse(null);
    }
    
    public void quitar(Long id) {
        repo.deleteById(id);
    }
}
