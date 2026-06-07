/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Interface.java to edit this template
 */
package com.example.CarritoPeriodo;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

/**
 *
 * @author Wiener
 */
public interface RepositorioLineaPeriodo extends JpaRepository<LineaPeriodo, Long> {

    List<LineaPeriodo> findByIdHorario(Long idHorario);
}
