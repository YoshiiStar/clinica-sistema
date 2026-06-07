/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Interface.java to edit this template
 */
package com.example.CarritoMedicamentos;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 *
 * @author Wiener
 */
public interface RepositorioLineaMedicamento  extends JpaRepository<LineaMedicamento, Long>{
    List<LineaMedicamento> findByRecetaId(Long recetaId);
}
