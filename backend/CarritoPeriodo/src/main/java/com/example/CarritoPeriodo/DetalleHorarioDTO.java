/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package com.example.CarritoPeriodo;

import java.util.List;

/**
 *
 * @author Wiener
 */
public class DetalleHorarioDTO {

    private HorarioDTO horario;
    private MedicoDTO medico;
    private List<DetallePeriodoDTO> periodos;

    public HorarioDTO getHorario() {
        return horario;
    }

    public void setHorario(HorarioDTO horario) {
        this.horario = horario;
    }

    public MedicoDTO getMedico() {
        return medico;
    }

    public void setMedico(MedicoDTO medico) {
        this.medico = medico;
    }

    public List<DetallePeriodoDTO> getPeriodos() {
        return periodos;
    }

    public void setPeriodos(List<DetallePeriodoDTO> periodos) {
        this.periodos = periodos;
    }
}
