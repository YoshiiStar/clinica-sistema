/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package com.example.Horario;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import java.util.List;

/**
 *
 * @author Wiener
 */
@Service
public class ServicioHorario {

    @Autowired
    private RepositorioHorario repo;

    public Horario grabar(Horario h) {
        return repo.save(h);
    }

    public List<Horario> listar() {
        return repo.findAll();
    }

    public Horario buscar(Long id) {
        return repo.findById(id).orElse(null);
    }
    
    public void quitar(Long id) {
        repo.deleteById(id);
    }
}
