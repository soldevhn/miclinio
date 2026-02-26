# 📋 Glosario de Términos Médicos

Este documento explica los términos médicos utilizados en el sistema de consultas médicas.

## 🔴 Campos Destacados (Siempre Visibles)

### APD - Antecedentes Patológicos

**Significado:** Antecedentes Patológicos (también conocido como Antecedentes Patológicos Personales)

**Definición:** Son todas las enfermedades previas que el paciente ha padecido a lo largo de su vida. Es información crítica que debe estar siempre visible ya que puede afectar el diagnóstico y tratamiento actual.

**Ejemplos:**
- Hipertensión arterial
- Diabetes mellitus tipo 2
- Asma bronquial
- Infarto al miocardio previo
- Cirugías previas
- Fracturas anteriores
- Enfermedades crónicas

**Por qué es importante:**
- Ayuda a identificar factores de riesgo
- Previene interacciones medicamentosas peligrosas
- Permite un diagnóstico más preciso
- Influye en las decisiones de tratamiento

---

### Alergias

**Significado:** Alergias Conocidas

**Definición:** Reacciones adversas del sistema inmunológico del paciente a ciertas sustancias. Esta información debe estar siempre visible en rojo ya que puede ser potencialmente mortal si no se tiene en cuenta.

**Tipos de alergias relevantes:**
- **Medicamentos:** Penicilina, aspirina, anestésicos, etc.
- **Alimentos:** Mariscos, nueces, lácteos, etc.
- **Ambientales:** Polen, ácaros, polvo, etc.
- **Otras sustancias:** Látex, metales, etc.

**Ejemplos de registro:**
- "Penicilina - anafilaxia"
- "AINEs - urticaria"
- "Mariscos - angioedema"
- "Látex - dermatitis de contacto"

**Por qué es crítico:**
- ⚠️ Previene reacciones alérgicas graves
- ⚠️ Evita choque anafiláctico
- ⚠️ Guía la selección de medicamentos alternativos

---

## 📝 Campos de la Consulta Médica

### HEA - Historia de Enfermedad Actual

**Significado:** Historia de Enfermedad Actual (también conocido como Motivo de Consulta Ampliado)

**Definición:** Es la descripción detallada y cronológica de los síntomas y la evolución de la enfermedad por la cual el paciente consulta en este momento.

**Qué debe incluir:**
1. **Inicio:** ¿Cuándo comenzaron los síntomas?
2. **Síntomas:** Descripción detallada de lo que siente el paciente
3. **Evolución:** ¿Han empeorado, mejorado o se mantienen igual?
4. **Factores agravantes:** ¿Qué hace que los síntomas empeoren?
5. **Factores aliviantes:** ¿Qué hace que mejoren?
6. **Tratamientos previos:** ¿Qué ha tomado o hecho el paciente?

**Ejemplo:**
```
"Paciente refiere dolor de cabeza desde hace 3 días, de inicio gradual, 
localizado en región frontal bilateral, de intensidad moderada (6/10), 
de tipo pulsátil. El dolor empeora con la luz (fotofobia) y el ruido 
(fonofobia). Ha tomado paracetamol 500mg cada 8 horas sin mejoría 
significativa. Niega fiebre, náuseas o vómitos. No ha presentado 
episodios similares anteriormente."
```

---

### Examen Físico

**Significado:** Exploración Física del Paciente

**Definición:** Son los hallazgos objetivos que el médico encuentra al examinar al paciente. Incluye inspección, palpación, percusión y auscultación.

**Componentes típicos:**

1. **Signos Vitales:**
   - Presión arterial (ej: 120/80 mmHg)
   - Temperatura (ej: 36.5°C)
   - Frecuencia cardíaca (ej: 72 lpm)
   - Frecuencia respiratoria (ej: 16 rpm)

2. **Aspecto General:**
   - Estado de conciencia
   - Estado nutricional
   - Hidratación

3. **Examen por Sistemas:**
   - Cabeza y cuello
   - Tórax (corazón y pulmones)
   - Abdomen
   - Extremidades
   - Neurológico

**Ejemplo:**
```
"Signos vitales: PA 120/80 mmHg, FC 72 lpm, FR 16 rpm, T° 36.5°C.
Paciente alerta y orientado en tiempo, espacio y persona. Buen estado 
general. Bien hidratado. Cabeza: normocéfalo, no masas palpables. 
Cuello: móvil, sin rigidez, no adenopatías. Tórax: simétrico, 
murmullo vesicular conservado, no estertores. Ruidos cardíacos 
rítmicos, no soplos. Abdomen: blando, depresible, no doloroso, 
ruidos hidroaéreos presentes. Extremidades: sin edema, pulsos 
periféricos presentes y simétricos."
```

---

### Dx - Diagnóstico

**Significado:** Diagnóstico Médico

**Definición:** Es la identificación de la enfermedad o condición que presenta el paciente, basándose en los síntomas (HEA) y los hallazgos del examen físico.

**Tipos de diagnóstico:**

1. **Diagnóstico Definitivo:** Cuando hay certeza total
   - Ejemplo: "Diabetes mellitus tipo 2"

2. **Diagnóstico Presuntivo:** Cuando hay alta probabilidad pero falta confirmación
   - Ejemplo: "Probable neumonía adquirida en la comunidad"

3. **Diagnóstico Diferencial:** Lista de posibles diagnósticos a considerar
   - Ejemplo: "Cefalea tensional vs Migraña sin aura"

**Estructura recomendada:**
- Ser específico y claro
- Usar nomenclatura médica estándar (CIE-10 cuando sea posible)
- Incluir severidad si aplica (leve, moderada, grave)

**Ejemplos:**
- "Cefalea tensional"
- "Gastroenteritis aguda"
- "Hipertensión arterial descontrolada"
- "Faringoamigdalitis aguda bacteriana"
- "Esguince de tobillo grado II"

---

### Tx - Tratamiento

**Significado:** Tratamiento Médico (del latín "Therapia")

**Definición:** Es el plan completo de tratamiento prescrito por el médico para tratar la enfermedad diagnosticada. Incluye medicamentos, medidas no farmacológicas, y recomendaciones.

**Componentes del tratamiento:**

1. **Medicamentos:**
   - Nombre del fármaco
   - Dosis
   - Vía de administración
   - Frecuencia
   - Duración

2. **Medidas no farmacológicas:**
   - Reposo
   - Dieta
   - Fisioterapia
   - Ejercicio

3. **Educación al paciente:**
   - Signos de alarma
   - Cuándo regresar
   - Prevención

4. **Seguimiento:**
   - Controles programados
   - Exámenes de laboratorio
   - Interconsultas

**Ejemplo completo:**
```
1. Farmacológico:
   - Ibuprofeno 400mg VO cada 8 horas por 5 días (con alimentos)
   - Omeprazol 20mg VO cada 24 horas por 5 días (protector gástrico)
   
2. Medidas generales:
   - Reposo relativo
   - Aplicar compresas frías en zona de dolor
   - Evitar exposición a pantallas por períodos prolongados
   - Mantener ambiente tranquilo y oscuro
   
3. Educación:
   - Signos de alarma: fiebre alta, rigidez de nuca, confusión
   - Hidratar adecuadamente (2 litros de agua al día)
   
4. Seguimiento:
   - Control en 7 días
   - Si no hay mejoría en 48 horas, regresar antes
   - Considerar estudios de imagen si persiste
```

---

## 🎯 Resumen Rápido

| Término | Significado | ¿Cuándo se usa? |
|---------|-------------|-----------------|
| **APD** | Antecedentes Patológicos | Al registrar al paciente (enfermedades previas) |
| **Alergias** | Alergias Conocidas | Al registrar al paciente (sustancias que causan reacción) |
| **HEA** | Historia de Enfermedad Actual | En cada consulta (¿por qué viene hoy el paciente?) |
| **Examen Físico** | Hallazgos al examinar | En cada consulta (¿qué encuentra el doctor?) |
| **Dx** | Diagnóstico | En cada consulta (¿qué enfermedad tiene?) |
| **Tx** | Tratamiento | En cada consulta (¿cómo se va a tratar?) |

---

## ⚠️ Importancia de Cada Campo

### Críticos (Rojo - Siempre Visibles)
- **APD** y **Alergias**: Pueden salvar vidas al prevenir complicaciones graves

### Esenciales (Cada Consulta)
- **HEA**: Base del diagnóstico
- **Examen Físico**: Evidencia objetiva
- **Dx**: Define el problema
- **Tx**: Solución al problema

---

## 📚 Para Saber Más

Si necesitas profundizar en estos conceptos, consulta:
- Guía de práctica clínica de tu institución
- Protocolos médicos estandarizados
- Literatura médica (UpToDate, PubMed, etc.)

---

**Nota:** Este documento está diseñado para desarrolladores que trabajan en sistemas médicos. Para uso clínico real, siempre consulta con profesionales de la salud y normativas locales.
