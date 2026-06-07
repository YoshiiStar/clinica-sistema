/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package com.example.Medicamento;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

/**
 *
 * @author Wiener
 */
@Service
public class ServicioMedicamento {

    @Autowired
    private RepositorioMedicamento repo;

    public Medicamento grabar(Medicamento m) {
        return repo.save(m);
    }

    public List<Medicamento> listar() {
        return repo.findAll();
    }

    public Medicamento buscar(Long id) {
        return repo.findById(id).orElse(null);
    }
    
       public void quitar(Long id) {
        repo.deleteById(id);
    }
       
}
