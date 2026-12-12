"""
Catálogo inicial de 50 láminas educativas veterinarias pre-cargadas por LazoVet
para Perros (P1-P10), Gatos (G1-G10), Conejos (C1-C10), Cuyes (Y1-Y10) y Erizos (E1-E10).
Cada médico las recibe en estado editable y listas para aprobar desde su perfil.
"""

from typing import List, Dict, Any

STARTER_EDUCATIONAL_CARDS: List[Dict[str, Any]] = [
    # =========================================================================
    # PERROS (P1 - P10)
    # =========================================================================
    {
        "codigo": "P1",
        "especie": "Perros",
        "categoria": "Vacunas Caninas",
        "titulo": "Vacunas y refuerzos en perros",
        "keywords": "vacuna perro, vacunas perro, octuple, sextuple, antirrabica, kc, tos perreras, refuerzo perro",
        "bullet_points": [
            "Esquema esencial en Chile: Óctuple/Séxtuple, Antirrábica y KC (Tos de las Perreras).",
            "Cachorros requieren serie inicial cada 3-4 semanas hasta completar inmunidad.",
            "Adultos necesitan refuerzo anual según evaluación veterinaria.",
            "Trae siempre su carné sanitario a cada control."
        ],
    },
    {
        "codigo": "P2",
        "especie": "Perros",
        "categoria": "Desparasitación",
        "titulo": "Desparasitación interna y externa en perros",
        "keywords": "desparasitar perro, antiparasitario perro, pulga, garrapata, pipeta, pastilla perro",
        "bullet_points": [
            "Externa (pulgas y garrapatas): mensual o trimestral según producto indicado.",
            "Interna (parásitos intestinales): cada 3 meses en adultos, más frecuente en cachorros.",
            "Pesa siempre a tu perro antes de calcular la dosis correcta.",
            "No uses productos sin indicación veterinaria."
        ],
    },
    {
        "codigo": "P3",
        "especie": "Perros",
        "categoria": "Nutrición Segura",
        "titulo": "Alimentos prohibidos y tóxicos en perros",
        "keywords": "comer perro, toxico perro, chocolate perro, uva, palta perro, cebolla perro, hueso cocido",
        "bullet_points": [
            "PROHIBIDOS: chocolate, uvas, pasas, cebolla, ajo y palta.",
            "PELIGRO: xilitol (chicles/productos sin azúcar) provoca hipoglicemia grave.",
            "Evita huesos cocidos: se astillan y pueden perforar el intestino.",
            "Ante ingesta sospechosa, escríbenos de inmediato con la hora y cantidad."
        ],
    },
    {
        "codigo": "P4",
        "especie": "Perros",
        "categoria": "Signos Digestivos",
        "titulo": "Vómitos o diarrea leve en perros",
        "keywords": "vomito perro, diarrea perro, guatita perro, suero perro",
        "bullet_points": [
            "Ofrece agua fresca en pequeños sorbos sin forzar.",
            "NUNCA administres medicamentos humanos (ibuprofeno, paracetamol, omeprazol sin dosis).",
            "URGENCIA si hay sangre, decaimiento marcado, abdomen duro o más de 2-3 episodios.",
            "Guarda foto o muestra si puedes para ayudar en la evaluación."
        ],
    },
    {
        "codigo": "P5",
        "especie": "Perros",
        "categoria": "Post-Vacuna",
        "titulo": "Cuidados después de una vacuna (Perros)",
        "keywords": "despues vacuna perro, post vacuna perro, decaido vacuna, bulto vacuna",
        "bullet_points": [
            "Es normal notar leve sueño o sensibilidad en el punto de inyección por 24 horas.",
            "Mantén reposo tranquilo y agua fresca disponible hoy.",
            "No presiones ni masajees si aparece un bultito pequeño pasajero.",
            "URGENCIA si notas hinchazón de cara/hocico, ronchas o dificultad para respirar."
        ],
    },
    {
        "codigo": "P6",
        "especie": "Perros",
        "categoria": "Higiene y Baño",
        "titulo": "¿Cuándo bañar a mi cachorro o recién vacunado?",
        "keywords": "banar cachorro, bano perro, primer bano, banar despues vacuna",
        "bullet_points": [
            "Espera al menos 7-10 días tras la vacuna y completa el esquema inicial antes de peluquería.",
            "Si se ensucia antes, usa limpieza localizada tibia o espuma en seco veterinaria.",
            "Usa siempre agua tibia y seca completamente con secador suave sin quemar.",
            "Evita corrientes de aire durante las primeras horas post-baño."
        ],
    },
    {
        "codigo": "P7",
        "especie": "Perros",
        "categoria": "Post-Cirugía",
        "titulo": "Cuidados post-esterilización y cirugía (Perros)",
        "keywords": "esterilizacion perro, castracion perro, puntos perro, collar isabelino, post operatorio perro",
        "bullet_points": [
            "Collar isabelino o faja puesta 24/7 hasta el retiro de puntos.",
            "Revisa la herida diariamente: debe verse limpia, seca y sin mal olor.",
            "Reposo estricto los primeros 7-10 días: paseos cortos solo con correa.",
            "Cumple el horario exacto de analgésicos/antibióticos recetados."
        ],
    },
    {
        "codigo": "P8",
        "especie": "Perros",
        "categoria": "Urgencias",
        "titulo": "Signos de urgencia veterinaria en perros",
        "keywords": "urgencia perro, emergencia perro, encias palidas, abdomen hinchado, convulsion perro",
        "bullet_points": [
            "Dificultad para respirar, lengua azulada o encías pálidas/blancas.",
            "Abdomen muy hinchado, duro y con arcadas sin vómito (torsión gástrica).",
            "Convulsiones, atropello, caídas fuertes o sangrado activo.",
            "Acude de inmediato a urgencias 24h o contáctanos directo por teléfono."
        ],
    },
    {
        "codigo": "P9",
        "especie": "Perros",
        "categoria": "Verano y Calor",
        "titulo": "Golpe de calor y cuidado de patitas en verano",
        "keywords": "calor perro, golpe calor perro, quemadura patas, asfalto perro, jadeo",
        "bullet_points": [
            "Pasea temprano antes de las 10:00 o tarde después de las 19:30 hrs.",
            "Regla del asfalto: si tu mano no aguanta 5 segundos en el suelo, quema sus almohadillas.",
            "Nunca lo dejes dentro de un auto estacionado, ni siquiera con ventana abierta.",
            "Si jadea en exceso y está débil, llévalo a sombra, moja patas/ingle y consulta urgente."
        ],
    },
    {
        "codigo": "P10",
        "especie": "Perros",
        "categoria": "Normativa Chile",
        "titulo": "Tenencia Responsable y Ley Cholito (Perros)",
        "keywords": "chip perro, microchip, ley cholito, registro mascotas, certificado perro",
        "bullet_points": [
            "El microchip subcutáneo e inscripción en registratumascota.cl son obligatorios en Chile.",
            "Mantén actualizada tu vacuna Antirrábica vigente y datos de contacto.",
            "Paseo siempre con correa (y bozal si corresponde según normativa vigente).",
            "Pídenos el Certificado de Implantación o Carné PDF cuando lo necesites."
        ],
    },

    # =========================================================================
    # GATOS (G1 - G10)
    # =========================================================================
    {
        "codigo": "G1",
        "especie": "Gatos",
        "categoria": "Vacunas Felinas",
        "titulo": "¿Mi gato indoor necesita vacunas?",
        "keywords": "vacuna gato, gato indoor, triple felina, leucemia felina, antirrabica gato",
        "bullet_points": [
            "Sí: los virus viajan en zapatos, ropa o visitas a consulta/peluquería.",
            "Esenciales: Triple Felina (panleucopenia, rinotraqueitis, calicivirus) y Antirrábica.",
            "Leucemia Felina (FeLV): se indica previo test negativo según exposición.",
            "Mantén su refuerzo anual para evitar enfermedades graves."
        ],
    },
    {
        "codigo": "G2",
        "especie": "Gatos",
        "categoria": "Toxicología Felina",
        "titulo": "Plantas, alimentos y remedios mortales en gatos",
        "keywords": "toxico gato, lirio gato, planta gato, paracetamol gato, chocolate gato",
        "bullet_points": [
            "EXTREMO PELIGRO: Lirios / azucenas (incluso el polen o agua del florero causan falla renal).",
            "NUNCA des paracetamol, ibuprofeno ni aspirina: son mortales en gatos.",
            "Alimentos prohibidos: cebolla, ajo, cebollín, chocolate, uvas y alcohol.",
            "Ante cualquier contacto con lirios o fármacos, acude a urgencia de inmediato."
        ],
    },
    {
        "codigo": "G3",
        "especie": "Gatos",
        "categoria": "Urgencia Urinaria",
        "titulo": "Mi gato va al arenero y no orina (Urgencia)",
        "keywords": "gato no orina, arenero sangre, obstruccion gato, maulla arenero, pipi gato",
        "bullet_points": [
            "Ir repetidamente al arenero, hacer gotitas o maullar de dolor es URGENCIA ROJA.",
            "En gatos machos puede ser una obstrucción uretral potencialmente mortal en horas.",
            "No esperes al día siguiente ni des remedios caseros.",
            "Contáctanos o acude a urgencias veterinarias 24h de inmediato."
        ],
    },
    {
        "codigo": "G4",
        "especie": "Gatos",
        "categoria": "Digestivo Felino",
        "titulo": "Bolas de pelo vs. vómito crónico en gatos",
        "keywords": "bola pelo gato, vomito gato, pelo gato, malta gato",
        "bullet_points": [
            "Expulsar una bola de pelo muy ocasional puede pasar, pero vomitar semanalmente NO es normal.",
            "Cepilla frecuentemente para disminuir la ingestión de pelo.",
            "Consulta si vomita comida, espuma, bilis o baja de peso.",
            "Evita dar remedios o aceites caseros sin indicación médica."
        ],
    },
    {
        "codigo": "G5",
        "especie": "Gatos",
        "categoria": "Hidratación y Riñón",
        "titulo": "Cómo hidratar a tu gato y cuidar sus riñones",
        "keywords": "agua gato, rinon gato, fuente agua, comida humeda gato",
        "bullet_points": [
            "Ubica varios pocillos amplios o fuentes de agua circulante en zonas tranquilas.",
            "Separa siempre el agua de la comida y lejos de los areneros.",
            "Complementa con alimento húmedo (latas o sobres) según indicación.",
            "Controla si notas que toma mucha más agua u orina en exceso."
        ],
    },
    {
        "codigo": "G6",
        "especie": "Gatos",
        "categoria": "Desparasitación",
        "titulo": "Desparasitación en gatos de departamento",
        "keywords": "desparasitar gato, pulgas gato, pipeta gato, antiparasitario gato",
        "bullet_points": [
            "Aunque no salga, huevos de pulgas y parásitos entran en zapatos o mascotas visitantes.",
            "Usa únicamente antiparasitarios aprobados para FELINOS (jamás productos de perro).",
            "Frecuencia habitual: externa mensual/trimestral e interna cada 3 meses.",
            "Verifica el peso actual antes de aplicar cualquier dosis."
        ],
    },
    {
        "codigo": "G7",
        "especie": "Gatos",
        "categoria": "Manejo Cat-Friendly",
        "titulo": "Cómo preparar a tu gato sin estrés para consulta",
        "keywords": "estres gato, transportar gato, jaula gato, visita domicilio gato",
        "bullet_points": [
            "Deja la transportadora abierta días antes en un lugar tranquilo con su manta favorita.",
            "Para visita a domicilio: prepara una habitación pequeña sin escondites inalcanzables.",
            "Cubre la transportadora con una toalla en traslados para disminuir estímulos visuales.",
            "Manejo respetuoso y calmo reduce ansiedad y facilita el examen físico."
        ],
    },
    {
        "codigo": "G8",
        "especie": "Gatos",
        "categoria": "Post-Cirugía",
        "titulo": "Cuidados post-esterilización en gatos",
        "keywords": "esterilizar gata, castrar gato, faja gata, puntos gato",
        "bullet_points": [
            "Usa faja postquirúrgica o collar cómodo para evitar que se lama los puntos.",
            "Evita que salte a muebles altos durante los primeros 5-7 días.",
            "Revisa la incisión cada día: sin enrojecimiento severo, pus ni hinchazón.",
            "Mantén el arenero limpio (usa papel o pellet limpio si la doctora lo indica)."
        ],
    },
    {
        "codigo": "G9",
        "especie": "Gatos",
        "categoria": "Nutrición y Ayuno",
        "titulo": "Mi gato dejó de comer por 24 horas (Alerta)",
        "keywords": "gato no come, ayuno gato, lipidosis gato, inapetencia gato",
        "bullet_points": [
            "Los gatos NO deben pasar más de 24-48 horas sin comer.",
            "El ayuno prolongado puede desencadenar lipidosis hepática (hígado graso grave).",
            "Revisa si además se esconde, babea o no usa el arenero.",
            "Agenda evaluación veterinaria pronta si rechaza alimento por más de 1 día."
        ],
    },
    {
        "codigo": "G10",
        "especie": "Gatos",
        "categoria": "Bienestar Felino",
        "titulo": "Regla de los areneros y prevención de estrés",
        "keywords": "arenero gato, orina fuera arenero, estres gato, cuantos areneros",
        "bullet_points": [
            "Fórmula recomendada: cantidad de gatos + 1 arenero adicional en la casa.",
            "Retira desechos al menos 1-2 veces al día y usa arena suave sin perfume fuerte.",
            "Ubícalos en lugares tranquilos, lejos de lavadoras o zonas de paso.",
            "Orinar fuera de la caja suele indicar estrés o molestia urinaria médica."
        ],
    },

    # =========================================================================
    # CONEJOS (C1 - C10)
    # =========================================================================
    {
        "codigo": "C1",
        "especie": "Conejos",
        "categoria": "Nutrición Exóticos",
        "titulo": "¿Qué puede comer tu conejo?",
        "keywords": "comer conejo, dieta conejo, alimentacion conejo, heno, verdura conejo, que come",
        "bullet_points": [
            "80% Heno fresco ilimitado para dientes y digestión.",
            "15% Verduras de hoja verde (rúcula, achicoria, escarola).",
            "5% Pellet de buena calidad + agua limpia siempre disponible.",
            "EVITAR: lechuga iceberg, pan, galletas, palta o cebolla."
        ],
    },
    {
        "codigo": "C2",
        "especie": "Conejos",
        "categoria": "Urgencia Exóticos",
        "titulo": "Conejo dejó de comer o no hace fecas (Urgencia)",
        "keywords": "conejo no come, conejo no hace caca, estasis conejo, sin fecas conejo",
        "bullet_points": [
            "Si pasa más de 8-10 horas sin comer ni defecar, es URGENCIA MÉDICA.",
            "Puede tratarse de estasis gastrointestinal, cuadro doloroso y peligroso.",
            "No fuerces comida si sospechas obstrucción sin evaluación médica.",
            "Contáctanos de inmediato para atención prioritaria."
        ],
    },
    {
        "codigo": "C3",
        "especie": "Conejos",
        "categoria": "Odontología",
        "titulo": "Salud dental y molares en conejos",
        "keywords": "dientes conejo, molares conejo, babeo conejo, ojo lloroso conejo",
        "bullet_points": [
            "Sus dientes y muelas crecen toda la vida.",
            "El heno abundante es el principal desgaste natural para sus molares.",
            "Señales de alerta: babeo en barbilla, lagrimeo, dejar comida dura o bajar de peso.",
            "Nunca cortes dientes en casa con alicates; requiere control veterinario."
        ],
    },
    {
        "codigo": "C4",
        "especie": "Conejos",
        "categoria": "Medicina Preventiva",
        "titulo": "Control preventivo, ácaros y chequeos en conejos",
        "keywords": "vacuna conejo, acaros conejo, orejas conejo, desparasitar conejo",
        "bullet_points": [
            "Requieren chequeo preventivo cada 6-12 meses (peso, molares, oídos y piel).",
            "Costras en orejas o caspa en lomo suelen indicar ácaros tratables en consulta.",
            "NUNCA uses fipronil (pipetas clásicas de perro/gato): es tóxico mortal en conejos.",
            "Consulta por el manejo preventivo adecuado según su entorno."
        ],
    },
    {
        "codigo": "C5",
        "especie": "Conejos",
        "categoria": "Termorregulación",
        "titulo": "Prevención de golpe de calor en conejos",
        "keywords": "calor conejo, golpe calor conejo, verano conejo, orejas calientes",
        "bullet_points": [
            "Son muy sensibles a temperaturas sobre 26-28 °C.",
            "Coloca botellas con agua congelada envueltas en toalla o cerámica fría cerca.",
            "NUNCA los sumerjas en agua fría ni los mojes por completo (riesgo de shock).",
            "Si respira muy rápido con boca abierta o queda flácido, es urgencia grave."
        ],
    },
    {
        "codigo": "C6",
        "especie": "Conejos",
        "categoria": "Higiene",
        "titulo": "¿Se pueden bañar los conejos?",
        "keywords": "banar conejo, bano conejo, lavar conejo, conejo sucio",
        "bullet_points": [
            "NO se deben bañar sumergidos en agua: sufren estrés severo e hipotermia.",
            "Ellos mismos se acicalan igual que los gatos.",
            "Si se mancha la zona trasera, limpia solo localmente con paño tibio y seca muy bien.",
            "Si mantiene suciedad frecuente en cola/patas, agenda revisión clínica."
        ],
    },
    {
        "codigo": "C7",
        "especie": "Conejos",
        "categoria": "Hábitat y Patas",
        "titulo": "Piso adecuado y prevención de pododermatitis",
        "keywords": "llagas patas conejo, pododermatitis conejo, piso conejo, jaula rejilla",
        "bullet_points": [
            "Evita pisos de rejilla metálica o superficies duras resbaladizas.",
            "Usa alfombras lavables, mantas firmes o bandejas sanitarias con sustrato de papel.",
            "Revisa regularmente los talones por enrojecimiento o pérdida de pelo.",
            "Mantén uñas cortas para repartir bien el peso en sus patitas."
        ],
    },
    {
        "codigo": "C8",
        "especie": "Conejos",
        "categoria": "Digestión",
        "titulo": "Cecótrofos normales vs. diarrea verdadera",
        "keywords": "cecotrofo conejo, caca blanda conejo, diarrea conejo, racimo conejo",
        "bullet_points": [
            "Los cecótrofos parecen pequeños racimos brillantes y el conejo los come directo.",
            "Si quedan muchos pegados, suele haber exceso de pellet, premios o estrés.",
            "La diarrea líquida verdadera en conejos es una URGENCIA grave.",
            "Aumenta heno de calidad y consulta si notas fecas líquidas o mal olor."
        ],
    },
    {
        "codigo": "C9",
        "especie": "Conejos",
        "categoria": "Cirugía Preventiva",
        "titulo": "Importancia de esterilizar conejos y conejas",
        "keywords": "esterilizar conejo, castrar conejo, tumor coneja, marcaje conejo",
        "bullet_points": [
            "En hembras no esterilizadas el cáncer uterino es muy frecuente después de los 3-4 años.",
            "Reduce marcaje de orina, embarazos psicológicos y agresividad territorial.",
            "Ayuda a mantener mejor convivencia y uso de bandeja sanitaria.",
            "Evaluamos edad y condición previa en consulta antes de programar cirugía."
        ],
    },
    {
        "codigo": "C10",
        "especie": "Conejos",
        "categoria": "Urología",
        "titulo": "Orina anaranjada o roja: pigmentos vs. sangre",
        "keywords": "orina roja conejo, pipi rojo conejo, orina naranja conejo",
        "bullet_points": [
            "Pigmentos vegetales de zanahoria, diente de león o remolacha tiñen la orina naranja/roja.",
            "La orina normal pigmentada es uniforme; la sangre real suele verse en vetas o coágulos.",
            "Observa si puja al orinar, gime o queda con la zona húmeda.",
            "Ante duda o dolor al orinar, conviene un examen de orina en consulta."
        ],
    },

    # =========================================================================
    # CUYES / COBAYOS (Y1 - Y10)
    # =========================================================================
    {
        "codigo": "Y1",
        "especie": "Cuyes",
        "categoria": "Nutrición Exóticos",
        "titulo": "Vitamina C diaria obligatoria en cuyes",
        "keywords": "vitamina c cuy, pimenton cuy, escorbuto cuy, cobayo vitamina",
        "bullet_points": [
            "Los cobayos NO producen Vitamina C: deben recibirla todos los días.",
            "Fuente natural ideal: 1 trozo diario de pimentón rojo o verde fresco sin pepas.",
            "No confíes solo en gotas en el agua: se oxidan y cambian el sabor.",
            "Su falta produce debilidad articular, encías sangrantes y caída de pelo."
        ],
    },
    {
        "codigo": "Y2",
        "especie": "Cuyes",
        "categoria": "Nutrición Exóticos",
        "titulo": "Alimentación segura y prohibidos en cuyes",
        "keywords": "comer cuy, dieta cuy, cobayo comida, heno cuy, verduras cuy",
        "bullet_points": [
            "Base diaria: heno fresco ilimitado + pimentón + verduras de hoja verde.",
            "Pellet específico para cobayos con Vitamina C estabilizada (sin semillas).",
            "PROHIBIDOS: papa, cebolla, ajo, palta, pan, lácteos o lechuga iceberg.",
            "Modera el perejil o espinaca en adultos por su alto contenido de calcio."
        ],
    },
    {
        "codigo": "Y3",
        "especie": "Cuyes",
        "categoria": "Urgencias Exóticos",
        "titulo": "Signos de alerta grave en cobayos",
        "keywords": "cuy enfermo, cuy erizado, cuy no come, cobayo decaido",
        "bullet_points": [
            "Por instinto ocultan síntomas hasta encontrarse muy debilitados.",
            "URGENCIA si está quieto en un rincón, pelo erizado, ojos hundidos o no come.",
            "Deja de vocalizar o respira haciendo ruido/clics.",
            "Nunca esperes varios días en un cuy que dejó de comer."
        ],
    },
    {
        "codigo": "Y4",
        "especie": "Cuyes",
        "categoria": "Dermatología",
        "titulo": "Picazón intensa y caída de pelo en cuyes",
        "keywords": "cuy se rasca, caspa cuy, acaros cuy, hongo cuy, pelo cuy",
        "bullet_points": [
            "Rascado intenso, costras o zonas peladas suelen ser ácaros o tiña.",
            "Los ácaros en cuyes causan dolor severo y pueden desencadenar crisis si no se tratan.",
            "NUNCA apliques antipulgas de perro ni talcos comerciales.",
            "Requiere diagnóstico y dosis exacta según su peso en gramos."
        ],
    },
    {
        "codigo": "Y5",
        "especie": "Cuyes",
        "categoria": "Hábitat y Patas",
        "titulo": "Piso seguro y pododermatitis en cuyes",
        "keywords": "patas cuy, llagas cuy, piso cobayo, vetbed cuy",
        "bullet_points": [
            "Nunca uses pisos de alambre o rejilla: lesionan sus patitas.",
            "Prefiere recinto amplio con superficie acolchada lavable (polar/vetbed).",
            "Mantén la zona seca retirando suciedad a diario.",
            "Consulta si notas patas inflamadas, rojas o con costras."
        ],
    },
    {
        "codigo": "Y6",
        "especie": "Cuyes",
        "categoria": "Cuidado Diario",
        "titulo": "Corte de uñas, limpieza y baños en cobayos",
        "keywords": "unas cuy, banar cuy, glandula cuy, higiene cobayo",
        "bullet_points": [
            "Sus uñas crecen rápido y se curvan: recorta solo la punta transparente cada mes.",
            "Evita baños innecesarios; si hace frío tienen alto riesgo de resfrío.",
            "Machos requieren revisión ocasional del saco/glándula perineal en control.",
            "Si prefieres, te enseñamos o realizamos el corte seguro en consulta."
        ],
    },
    {
        "codigo": "Y7",
        "especie": "Cuyes",
        "categoria": "Odontología",
        "titulo": "Problemas molares y baja de peso en cuyes",
        "keywords": "dientes cuy, molares cobayo, cuy baja peso, babeo cuy",
        "bullet_points": [
            "Sus molares crecen continuamente y pueden formar puentes sobre la lengua.",
            "Señal temprana: toma comida pero la suelta, mastica lento o baja de peso.",
            "Pesa a tu cuy cada semana en pesa de cocina para detectar cambios antes.",
            "El heno continuo previene gran parte de las maloclusiones."
        ],
    },
    {
        "codigo": "Y8",
        "especie": "Cuyes",
        "categoria": "Respiratorio",
        "titulo": "Resfríos e infecciones respiratorias en cobayos",
        "keywords": "mocos cuy, estornuda cuy, respira mal cuy, ojos llorosos cuy",
        "bullet_points": [
            "Secreción nasal, estornudos repetidos o legañas requieren pronta evaluación.",
            "Ubica su recinto lejos de corrientes de aire, ventanas abiertas o humedad.",
            "Un resfrío leve puede avanzar rápido hacia neumonía en cobayos.",
            "Evita sustratos con polvo o perfumes ambientales cerca de ellos."
        ],
    },
    {
        "codigo": "Y9",
        "especie": "Cuyes",
        "categoria": "Hábitat",
        "titulo": "Sustratos seguros vs. viruta de madera en cuyes",
        "keywords": "viruta cuy, sustrato cuy, aserrin cobayo, jaula cuy",
        "bullet_points": [
            "EVITA viruta aromática de pino o cedro y aserrín fino: irritan vías respiratorias e hígado.",
            "Mejores opciones: mantas polares absorbentes, vetbed o pellet de papel prensado.",
            "Limpia con detergente suave sin cloro ni aromas fuertes.",
            "Un ambiente libre de polvo protege ojos, nariz y pulmones."
        ],
    },
    {
        "codigo": "Y10",
        "especie": "Cuyes",
        "categoria": "Comportamiento",
        "titulo": "Vida social y convivencia segura en cobayos",
        "keywords": "otro cuy, compania cuy, pelea cuy, cuarentena cuy",
        "bullet_points": [
            "Son animales sociales que suelen vivir más felices en pareja del mismo sexo.",
            "Realiza siempre 14 días de cuarentena y chequeo previo al traer un nuevo cuy.",
            "Haz la presentación en territorio neutro, amplio y con varios escondites.",
            "Evita juntar macho y hembra sin esterilizar por riesgo grave en partos tardíos."
        ],
    },

    # =========================================================================
    # ERIZOS DE TIERRA (E1 - E10)
    # =========================================================================
    {
        "codigo": "E1",
        "especie": "Erizos",
        "categoria": "Temperatura Vital",
        "titulo": "Temperatura ideal en erizos (22–26 °C) y peligro de frío",
        "keywords": "frio erizo, temperatura erizo, hibernacion erizo, erizo frio, calefactor erizo",
        "bullet_points": [
            "Deben vivir siempre entre 22 °C y 26 °C (nunca menos de 20 °C).",
            "El frío desencadena intento de hibernación, condición MORTAL en erizos africanos.",
            "Usa placa cerámica calefactora con termostato (evita luces brillantes de noche).",
            "Si su guatita está fría y no despierta, entíbialo gradualmente contra tu cuerpo y consulta."
        ],
    },
    {
        "codigo": "E2",
        "especie": "Erizos",
        "categoria": "Nutrición Exóticos",
        "titulo": "Dieta correcta y prohibidos para erizo de tierra",
        "keywords": "comer erizo, dieta erizo, alimento erizo, tenebrios erizo, leche erizo",
        "bullet_points": [
            "Base: alimento específico para erizos o croqueta de gato adulto premium baja en grasa.",
            "Complemento: insectos seguros criados en cautiverio (tenebrios/grillos con moderación).",
            "PROHIBIDOS: leche/lácteos (son intolerantes), uvas, pasas, cebolla, palta y cítricos.",
            "Controla la porción nocturna para evitar obesidad e hígado graso."
        ],
    },
    {
        "codigo": "E3",
        "especie": "Erizos",
        "categoria": "Dermatología",
        "titulo": "Caída de púas y caspa blanca: ¿ácaros o muda?",
        "keywords": "puas erizo, caspa erizo, acaros erizo, se rasca erizo",
        "bullet_points": [
            "Entre las 6-16 semanas ocurre la muda juvenil normal de púas.",
            "Si ves caspa abundante, costras en orejas o pérdida en adultos, suele haber ácaros.",
            "Es fácilmente tratable en consulta calculando dosis por peso exacto.",
            "No apliques aceites en la piel antes de que la doctora examine."
        ],
    },
    {
        "codigo": "E4",
        "especie": "Erizos",
        "categoria": "Comportamiento",
        "titulo": "¿Qué es el 'ungimiento' (espuma en sus púas)?",
        "keywords": "espuma erizo, ungimiento erizo, baba erizo, se muerde erizo",
        "bullet_points": [
            "Cuando huelen un aroma nuevo, producen espuma blanca y se la untan en las púas.",
            "Es una conducta natural normal y dura solo unos minutos.",
            "Preocúpate si ves salivación constante, letargo, vómitos o encías inflamadas.",
            "Evita perfumes, cremas fuertes o desinfectantes cerca de su recinto."
        ],
    },
    {
        "codigo": "E5",
        "especie": "Erizos",
        "categoria": "Hábitat Seguro",
        "titulo": "Rueda de ejercicio segura para erizos",
        "keywords": "rueda erizo, ejercicio erizo, pata atrapada erizo",
        "bullet_points": [
            "Usa rueda de superficie SÓLIDA continua (tipo plástico liso, mín. 28-30 cm diámetro).",
            "PROHIBIDAS ruedas de rejilla o barrotes abiertos: fracturan dedos y patitas.",
            "Limpia la rueda cada mañana (suelen defecar mientras corren de noche).",
            "Un diámetro amplio protege su columna vertebral al correr."
        ],
    },
    {
        "codigo": "E6",
        "especie": "Erizos",
        "categoria": "Higiene",
        "titulo": "Baño de patitas ('botitas') seguro sin resfriar",
        "keywords": "banar erizo, patas erizo, botitas erizo, limpiar erizo",
        "bullet_points": [
            "No necesitan baños completos frecuentes (resecan su piel).",
            "Para limpiar sus patitas usa 1-2 cm de agua tibia en recipiente bajo.",
            "Cepilla suavemente las uñas con cepillo blando y jabón neutro hipoalergénico.",
            "Seca por completo en toalla tibia dentro de habitación temperada."
        ],
    },
    {
        "codigo": "E7",
        "especie": "Erizos",
        "categoria": "Digestión",
        "titulo": "Fecas verdes o mucosas en erizos",
        "keywords": "caca verde erizo, diarrea erizo, fecas erizo",
        "bullet_points": [
            "Heces verdes ocasionales pueden ocurrir por estrés tras mudanza o cambio de dieta.",
            "Si persisten más de 24-48h, tienen sangre o huelen muy mal, consulta.",
            "Revisa siempre cuánto alimento dejó en su plato cada mañana.",
            "Hidratación limpia en pocillo bajo ayuda a prevenir deshidratación."
        ],
    },
    {
        "codigo": "E8",
        "especie": "Erizos",
        "categoria": "Odontología",
        "titulo": "Cuidado dental y lesiones orales en erizos",
        "keywords": "boca erizo, dientes erizo, bulto boca erizo, sarro erizo",
        "bullet_points": [
            "Son muy propensos a sarro dental, gingivitis y masas orales después de los 2 años.",
            "Señales: come solo cosas blandas, rasca su hocico, babea o pierde peso.",
            "Las croquetas firmes ayudan mecánicamente más que dietas solo húmedas.",
            "Incluye revisión oral periódica en su control anual."
        ],
    },
    {
        "codigo": "E9",
        "especie": "Erizos",
        "categoria": "Medicina Preventiva",
        "titulo": "¿Los erizos llevan vacunas o desparasitación?",
        "keywords": "vacuna erizo, desparasitar erizo, control anual erizo",
        "bullet_points": [
            "Los erizos NO reciben vacunas de perro ni gato.",
            "Sí necesitan chequeo clínico anual (o semestral sobre los 3 años).",
            "La desparasitación se realiza según examen coprológico o hallazgo dermatológico.",
            "Pesa a tu erizo periódicamente para detectar cambios silenciosos."
        ],
    },
    {
        "codigo": "E10",
        "especie": "Erizos",
        "categoria": "Urgencias Exóticos",
        "titulo": "Signos de urgencia nocturna en erizos",
        "keywords": "urgencia erizo, erizo tambalea, erizo herido, pelo dedo erizo",
        "bullet_points": [
            "Tambaleo al caminar o debilidad en patas traseras.",
            "Pelos o hilos humanos enredados apretando dedos o patas (revisar seguido).",
            "Abdomen frío, sangrado o más de 24h sin comer ni moverse de noche.",
            "Contáctanos de inmediato ante cualquiera de estos signos."
        ],
    },
]
