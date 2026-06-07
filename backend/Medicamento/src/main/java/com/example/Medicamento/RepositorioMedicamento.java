/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Interface.java to edit this template
 */
package com.example.Medicamento;

import org.springframework.data.jpa.repository.JpaRepository;

/**
 *
 * @author Wiener
 */
public interface RepositorioMedicamento extends JpaRepository<Medicamento, Long> {
    
}
