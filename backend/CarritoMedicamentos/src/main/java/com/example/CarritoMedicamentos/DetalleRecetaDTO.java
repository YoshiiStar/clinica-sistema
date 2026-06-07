/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Class.java to edit this template
 */
package com.example.CarritoMedicamentos;

import java.util.List;

/**
 *
 * @author Wiener
 */
public class DetalleRecetaDTO {

    private RecetaDTO receta;
    private MedicoDTO medico;
    private List<DetalleMedicamentoDTO> medicamentos;

    public RecetaDTO getReceta() {
        return receta;
    }

    public void setReceta(RecetaDTO receta) {
        this.receta = receta;
    }

    public MedicoDTO getMedico() {
        return medico;
    }

    public void setMedico(MedicoDTO medico) {
        this.medico = medico;
    }

    public List<DetalleMedicamentoDTO> getMedicamentos() {
        return medicamentos;
    }

    public void setMedicamentos(List<DetalleMedicamentoDTO> medicamentos) {
        this.medicamentos = medicamentos;
    }

}
