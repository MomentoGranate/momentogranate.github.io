// Las situaciones de Tu carrera granate. Todo inventado: sin nombres de personas reales.
// Cada una: "# tema condiciones", el texto y las opciones. Condiciones: puestos (ARQ DEF MED DEL, o uno exacto: LAT CEN VC VI ENG EXT DC; CAM es cualquiera menos el arquero), edades (17-22),
// L solo en Lanús, F en otro club, X en otro país, I donde hablan otro idioma, EUR en Europa, pj>40, h>60, d<40, p>200 (plata en miles), f<35, c<35, cap y nocap, turbio, x2 (puede salir dos veces).
// Opción: "- lo que se elige | lo que pasa {efectos}" si es seguro, o "- lo que se elige | chance | si sale bien {…} | si sale mal {…}". Con varias respuestas separadas por " // ", sale una al azar.
// Con "@juego chance" en lugar de la chance, se juega (app/minijuegos.js: tiro, atajar, quite, pase, gambeta, cabezazo, pizarra, equilibrio, jueguitos, sprint) y la chance vale si prefiere que lo decida la suerte.
// Efectos: n nivel, f físico, c cabeza, d técnico, h hinchas, p plata en miles de dólares, g gol, a asistencia, l parte de la temporada perdida (%), t chance extra de título (%), sel partidos en la Selección.
const TEXTO = `
# casa 17-20 L
Estás en la pensión del club y extrañás a tu familia. El domingo hay entrenamiento optativo.
- Me quedo a entrenar | El cuerpo técnico te vio solo en la cancha y lo anotó. {d8 n2 c-3}
- Viajo a mi casa | Volviste con la cabeza limpia y un táper lleno. {c9}
- Invito a mi familia al predio | Comieron todos con el plantel. Tu vieja se hizo amiga del cocinero. {c6 d2}
# casa 17-19
Terminás el secundario o te entrenás doble turno.
- Termino el secundario | Cumpliste con los dos. En tu casa, orgullo. {c7 d2}
- Doble turno | 60 | Diste un salto físico. {f6 n3} | Te sobrecargaste y paraste un mes. {f-4 l12}
- Lo hago a distancia, de noche | 60 | Te recibiste con ojeras. {c6 n1 d1} | Te dormiste en un examen y en una práctica. {c-4 d-3}
# entrena CAM 17-21 L
Primer entrenamiento con la Primera. Te toca marcarte con el capitán.
- Juego como siempre | 60 | Le gustó que no te achicaras. {d9 n2} | Te pasó por arriba. Aprendiste. {n1 c-3}
- Voy con respeto | Nadie se quejó, nadie se acordó. {d2}
- Le tiro un caño | 30 | Hubo un silencio. Después, la carcajada de todos. {n2 d6 h3} | Te lo cobró en la jugada siguiente. {f-4 c-2}
# vestuario 17-20 L
Te piden cantar una canción arriba de la silla por el debut.
- Canto una cumbia a los gritos | 75 | Te aplaudió hasta el utilero. {c6 d3} | Desafinaste tanto que todavía te cargan. {c2 h2}
- Pido que me lo perdonen | No zafaste: cantaste igual, y sin ganas. {c-2}
- Subo a otro debutante conmigo | Dos voces feas tapan mejor que una. {c5 d2}
# plata 17-21
Cobrás tu primer sueldo en serio.
- Se lo doy a mi vieja | Lloró media hora. Vos también. {c9}
- Me compro unos botines caros | Son lindos. Ampollan. {p-1 f-1 c2}
- Lo guardo | Primera decisión de grande. {p5}
# plata 17-23
Un representante conocido te ofrece llevar tu carrera y te regala los botines.
- Firmo con él | 50 | Te ordenó los números y la agenda. {p40 c3} | Filtró que te querías ir. A la gente no le cayó bien. {h-8}
- Sigo con mi familia | Decisión tranquila. {c4 h2}
- Pido que lo lea un abogado | 70 | Encontró una cláusula rara y la sacaron. {p25 c4} | El representante se ofendió y se fue con otro. {c-1}
# entrena 17-24 CAM
El técnico te quiere probar en otro puesto. No es el tuyo.
- Acepto | 60 | Le encontraste la vuelta y ahora sos más completo. {n5 d7} | No te sentiste cómodo y perdiste ritmo. {n-1 d3}
- Le digo que prefiero mi lugar | 45 | Lo entendió y te dio la chance donde rendís. {n2 d4} | No le gustó. Vas al banco un tiempo. {d-9}
- Pido aprender los dos puestos | 50 | Terminaste jugando en los dos. {n6 d5 f-2} | Mareaste al técnico y a vos mismo. {c-4 d-2}
# clasico 17-23 L
Se lesiona el titular en la semana del clásico con Banfield. El técnico te pregunta si estás.
- Estoy | 55 | Partidazo. La tribuna cantó tu apellido. {h14 n3 d6} | Te pesó. Se habló toda la semana. {h-6 c-4}
- Prefiero ir de a poco | Fuiste al banco. Nadie se enojó, nadie se enteró. {d-4}
- Estoy, pero pido que me ayuden | El capitán no se despegó de vos en toda la tarde. {h6 n2 c3}
# entrena 17-22
Te bajan a la Reserva por dos semanas.
- Juego como si fuera una final | La rompiste y volviste al tercer día. {n3 d7}
- Voy de mala gana | Se notó desde la platea. {d-8 c-3}
- Pregunto qué tengo que mejorar | Te hicieron una lista de tres cosas. Trabajaste las tres. {n4 c2}
# casa 17-22
Tus amigos del barrio te invitan al torneo del sábado.
- Juego un rato, sin meter la pierna | 70 | Ganaron y te comiste tres choripanes. {c7 f-1} | Un pozo, un tobillo, tres semanas. {l12 d-6}
- Voy a mirar | Hiciste de técnico. Perdieron. {c4}
- Les pago la inscripción y no juego | Te pusieron de sponsor en la camiseta: "El Nene". {p-2 c5 h2}
# redes 17-23
Tu cuenta pasó de 800 seguidores a 60 mil en una semana.
- La maneja un amigo | Fotos lindas, cero problemas. {h3}
- Contesto todo yo | 45 | La gente te siente cerca. {h7} | Le contestaste a uno que no tenías que contestarle. {h-6 c-4}
- Borro la aplicación | Dormís mejor que nunca. {c6}
# entrena 17-21
Un veterano del plantel te dice que hacés todo apurado.
- Le pido que me ayude | Se quedó con vos después de hora, todo el mes. {n4 c3}
- Le digo que juego así | 35 | Le gustó tu carácter. {d4 n1} | Te dejó de hablar hasta la primavera. {c-4}
- Le juego un asado a que mejoro | 55 | Pagó él. Con gusto. {n4 c4} | Pagaste vos, para treinta. {p-3 n2 d2}
# casa 17-20
Tu viejo te da indicaciones a los gritos desde la platea.
- Hablo con él en casa | Entendió. Ahora te grita bajito. {c6}
- Hago como que no lo escucho | Lo escuchó todo el estadio. {c-2 h1}
- Le consigo un lugar en la platea más alta | Desde ahí grita igual, pero llega menos. {c4}
# viaje 17-20
Primer viaje en avión con el plantel. Te toca el asiento del medio.
- Duermo como puedo | Llegaste con el cuello torcido. {f-1 c1}
- Me quedo charlando con el arquero suplente | Sabe más de fútbol que cualquiera. {c4 n1}
- Pido la ventanilla | 50 | Viste la cordillera por primera vez. {c6} | Te la negó el capitán. Aprendiste el orden de las cosas. {d2}
# entrena 17-22
La nutricionista encontró alfajores en tu bolso.
- Se los convido | Se comió uno. Quedó entre ustedes. {c4}
- Digo que son de un compañero | Tu compañero se enteró. {c-3 d-2}
- Los tiro delante de ella | Te felicitó. Te dolió. {f4}
# medico 17-23
Pegaste el estirón tarde y te duelen los tendones.
- Paro diez días | El cuerpo lo agradeció. {f6 l5}
- Sigo con hielo | 45 | Se pasó solo. {n2 d3} | Terminó siendo un mes. {f-5 l15}
- Cambio el entrenamiento por pileta | Volviste sin dolor y con otra espalda. {f5 l3}
# prensa 17-22 L
Primera nota en la tele. Te preguntan de qué cuadro eras de chico.
- De Lanús | Ovación por anticipado. {h7}
- Digo la verdad: era de otro | 40 | Valoraron la honestidad. {h3 c3} | Durante un mes te lo cantaron. {h-7}
- Contesto que ahora soy de Lanús | Salida de político. Sirvió. {h2}
# casa 17-24
Te mudás solo por primera vez. La heladera tiene mostaza y agua.
- Aprendo a cocinar | Tres recetas, todas con pollo. {f5 c2}
- Pido comida todos los días | Conocés por el nombre a los tres repartidores. {f-4 p-3}
- Le pido el departamento de al lado a un compañero | Comen juntos y se controlan. {c5 f2}
# entrena x2
El preparador físico te arma un plan aparte para la pretemporada.
- Lo hago entero | @sprint 75 | Volaste todo el año. {f8 n2} | Te pasaste de carga y arrancaste cansado. {f-3}
- Hago lo de todos | Cumpliste. {f2}
- Le propongo cambiar una parte | 50 | Le gustó que pensaras. {f6 d4 n1} | Te contestó que para eso estudió. {d-3 f2}
# entrena x2
Llega un técnico nuevo y arranca de cero con todos.
- Me quedo después de hora | Le gustó tu actitud. {d8 f-1 n1}
- Le pido una charla | 55 | Te explicó qué quiere de vos. {d10 n1} | Le pareció apurado. {d-4}
- Le demuestro en la primera práctica | @gambeta 52 | Pasaste a tres y anotó tu nombre. {d12 n2} | Te la sacaron en la primera. {d-3}
# vestuario CAM
El técnico te sacó a los 40 minutos y saliste caliente.
- Pateo una botella | 25 | Le pegaste a un tacho, hizo gracia. {c2} | La botella pasó cerca del presidente. {d-9 h-2}
- Me siento y me callo | Mañana será otro día. {d3}
- Lo saludo y voy al banco | Se lo contó a todos como ejemplo. {d6 c-1}
# vestuario
Dos compañeros se pelearon en la práctica y quedaste en el medio.
- Los separo | 80 | Terminaron tomando mate. {d4 c2} | Ligaste vos la piña. {f-2 c-2}
- Miro para otro lado | La cosa siguió en las duchas. {c-2}
- Les tiro un balde de agua | 55 | Silencio, risa y se terminó. {d3 c4} | Ahora estaban enojados los dos con vos. {d-3 c-2}
# vestuario pj>30
El plantel elige quién habla por los premios atrasados.
- Voy yo | 60 | Cobraron todos el viernes. {c4 d-1 p15} | Quedaste marcado con los dirigentes. {d-6}
- Que vaya el capitán | Le salió bien igual. {p10}
- Propongo ir todos juntos | El presidente no supo a quién mirar. Cobraron en diez días. {d2 c3 p12}
# entrena
En la práctica, el técnico para el equipo titular y no estás.
- Le gano al titular en el reducido | 55 | El sábado jugaste vos. {d9 n2} | Lo pasaste por arriba y no alcanzó. {n1}
- Le pregunto qué me falta | Te lo dijo sin vueltas. Tomaste nota. {n3 c1}
- Le pido la camiseta de suplente con una sonrisa | El técnico te vio. Entraste a los cincuenta. {d5 c2}
# entrena
Te proponen trabajar con un analista de video.
- Todos los martes | Empezaste a ver el partido un segundo antes. {n5}
- Prefiero la cancha | Metiste cien pases más por día. {n2 f1}
- Le pido que me muestre a los mejores en mi puesto | Copiaste dos movimientos. Nadie se dio cuenta de dónde salieron. {n4 c1}
# vestuario
Nadie quiere compartir habitación con el que ronca. Te miran a vos.
- Acepto y compro tapones | Le salvaste la concentración al grupo. {d3 c1}
- Sorteamos | 50 | Zafaste. {c3} | Te tocó a vos, todo el año. {c-4 f-1}
- Digo que el que ronca soy yo | 50 | Te dieron una habitación para vos solo. {f4 c2} | Te grabaron. Ahora es el audio del grupo. {c2 h1}
# entrena CAM 21-41
El técnico cambia el esquema y tu puesto queda en duda.
- Me adapto | 65 | Rendiste en el lugar nuevo. {n3 d8} | Te costó medio campeonato. {d-3 c-3}
- Le muestro números de cómo rindo mejor | 40 | Te hizo caso. {d6 n1} | Te contestó con otros números. {d-5}
- Me quedo practicando el puesto nuevo | @pizarra 58 | Te aprendiste los movimientos de memoria. {n5 d8} | Te cruzaste dos veces con el cinco. {d-2 n1}
# vestuario
Cumple años el utilero, 40 años en el club.
- Junto plata entre todos para un regalo | Le dieron un viaje. Lloró el vestuario entero. {d5 c6 p-2}
- Le regalo mi camiseta | La colgó en la utilería. {c4}
- Organizo que entre a la cancha con el equipo | La tribuna entera cantó su nombre. {h9 c5}
# entrena
Hay fecha doble y calor de enero.
- Pido jugar los dos | 45 | Fuiste el mejor de la semana. {h6 d5 f-3} | Acalambrado a los sesenta. {f-6 l6}
- Aviso que uno solo | El técnico agradeció la sinceridad. {f3 d1}
- Pido jugar el clásico y descansar el otro | 60 | Llegaste entero al que importaba. {h6 f2 d2} | Te guardaron en los dos. {d-4 f4}
# vestuario nocap pj>110 L
El capitán se va y el plantel te propone la cinta.
- La acepto | 75 | Capitán de Lanús. No se le explica a cualquiera. {h11 d7 c4 cap1} | Al principio te pesó, pero la llevás. {h5 c-3 cap1}
- Que la lleve otro | Hablás igual, sin cinta. {d1}
- Propongo que la comparta todo el grupo | Un capitán distinto por mes. Salió bien. {d5 c4 h3}
# vestuario cap L
Sos el capitán y un compañero llega tarde por tercera vez.
- Lo hablo aparte | Tenía un problema en la casa. Se acomodó. {d5 c2}
- Le pongo la multa | 60 | Pagó un asado para todos. {d4} | Se armaron dos grupos. {c-5}
- Le presto un despertador | Se rió. Llegó temprano diez días. {c3 d2}
# vestuario cap L
Racha sin ganar. El plantel espera que digas algo.
- Junto a todos sin el técnico | 60 | Se dijeron todo y ganaron tres seguidos. {d6 h4 n1} | Salió en los diarios al otro día. {d-6}
- Le pido al técnico que afloje | 50 | Aflojó y soltó al equipo. {d5 c3} | Se lo tomó mal. {d-7}
- Invito a comer a todos a casa | 65 | Hablaron hasta las dos. Ganaron el domingo. {d4 c6 p-3 h2} | Hablaron de todo menos de fútbol. {c4 p-3}
# entrena
Se rompe el micro camino al partido. Llegan con lo justo.
- Entro en calor en el pasillo | Tacos contra el cemento y a jugar. {f-1 d3}
- Pongo música y bajo los nervios de todos | Entraron cantando y ganaron. {c4 d3}
- Me bajo y empujo | 60 | Arrancó. Te lo agradeció hasta el chofer. {d5 h4 f-2} | No arrancó y te manchaste entero. {f-2 c2}
# noche 19-41
Cumpleaños de un compañero, dos días antes del partido.
- Paso un rato | 55 | A las doce estabas en tu casa. {c3} | Apareció una foto a las cuatro de la mañana. {h-8 d-8}
- Me quedo en casa | Descansaste. El grupo te cargó un poco. {f3}
- Invito yo y cierro el lugar | 35 | Unió al grupo y ganaron cinco seguidos. {d5 c5 p-6} | Se enteró el presidente. {d-12 h-4 p-6}
# noche 18-30
Te presentan a alguien en una fiesta y te pide salir el viernes. El sábado jugás.
- Le propongo el domingo | Le pareció mejor plan. {c6}
- Voy el viernes igual | 40 | Metiste el partido de tu vida. {n2 c5} | Bostezaste en el himno. {d-6 f-3}
- Le pregunto si quiere venir a la cancha | Vino. Hiciste todo lo posible para lucirte. {c6 n1}
# noche 20-41
Partida de cartas en la concentración, por plata.
- Juego poco y me voy a dormir | Perdiste lo de un café. {c2}
- Me quedo hasta el final | 45 | Le ganaste el reloj al preparador de arqueros. {p3 c4} | Perdiste, dormiste mal y jugaste peor. {p-8 f-2 d-3}
- Propongo jugar por vueltas a la cancha | Nadie perdió plata. El nueve corrió cuarenta. {f3 c4 d3}
# noche 21-41 p>150
Te ofrecen ser socio de un boliche.
- Pongo la plata | 25 | Explotó. Entrás gratis y cobrás. {p120 h-1} | Lo clausuraron a los dos meses. {p-90 c-5}
- Ni loco | El que se metió todavía está pagando. {c2}
- Le pregunto a mi contadora | Se rió tanto que entendiste la respuesta. {c3 p5}
# familia 20-34
Vas a tener un hijo y la fecha cae justo el día de una final.
- Me quedo en el parto | Llegó con tres kilos y medio. El plantel le dedicó el partido. {c14 h6 d-1}
- Juego y después corro | 60 | Llegaste con los botines puestos, diez minutos antes. {c10 h7 t4} | Llegaste tarde. Te lo van a recordar. {c-6 d4}
- Pido que corran la hora del partido | 15 | Nadie lo puede creer, pero la corrieron. {c16 h10} | Te dijeron que no. Fuiste al parto igual. {c12 d-3}
# familia 19-41
Tu viejo se enferma en plena temporada.
- Pido licencia y lo acompaño | Salió adelante. El club te bancó. {c8 l12 h3}
- Juego y voy de noche al sanatorio | 50 | Se la dedicaste en cada partido. {h6 c2 f-4} | No diste más y se notó. {c-9 f-5 n-1}
- Le pido al médico del club que lo vea | Cambió el tratamiento. Mejoró en dos semanas. {c9 d2}
# familia 21-36
Te separás en la mitad del campeonato.
- Empiezo terapia | Te ordenó más que cualquier pretemporada. {c10}
- Me refugio en el entrenamiento | 50 | Vivías en el predio y mejoraste. {n4 f3 c-2} | Te fuiste apagando. {c-9 d-3}
- Hablo con mis amigos de siempre | No dieron un solo consejo bueno. Te hicieron reír. {c7}
# familia 18-35
Tu hermano te pide trabajar con vos.
- Que me maneje los números | 40 | Resultó ordenado y desconfiado. {p60 c3} | Mezclaron familia y plata. Salió mal. {p-50 c-7}
- Le pago los estudios | Se recibió. Te mandó la foto con el título. {c8 p-12}
- Lo mando a hablar con mi contadora | 60 | Trabajan juntos y se llevan bárbaro. {p30 c5} | Duró una semana. Se ofendió toda la familia. {c-4}
# familia
Se casa tu mejor amigo el mismo día del partido.
- Voy al partido y llego al vals | Bailaste con los botines en la mano. {c5}
- Pido el día | 45 | Te lo dieron. Fuiste testigo. {c9 d-2} | Te lo negaron y quedó la idea de que no estabas enfocado. {d-7}
- Le mando un video con todo el plantel | Lo pasaron antes del vals. Lloró la suegra. {c6 h3}
# familia p>120
Podés comprarle la casa a tus viejos.
- La compro | Pusieron tu primera camiseta en el living. {c13 p-110 h3}
- Espero un año más | Te dijeron que no hacía falta. Hacía falta. {c-2}
- Les arreglo la que tienen | Techo nuevo y un quincho. No se querían ir igual. {c11 p-45 h2}
# familia 23-41
Tu hija quiere entrar con vos a la cancha, pero le da miedo el ruido.
- Le tapo los oídos y entramos juntos | La foto del año. {h7 c8}
- Que mire desde la platea | Te saludó los noventa minutos. {c4}
- Le compro tapones de colores | Entró con los de Lanús puestos. No se los sacó en todo el fin de semana. {c7 h4}
# familia
Un tío que no veías hace diez años te pide plata para un negocio.
- Le presto | 20 | Te la devolvió con un cordero. {p5 c4} | Atiende el teléfono cada vez menos. {p-25 c-3}
- Le digo que no | Se ofendió. En Navidad se le pasó. {c1}
- Voy a ver el negocio | 40 | Era una panadería de verdad. Te volviste socio. {p35 c4} | No había negocio. Había un galpón vacío. {c-2}
# familia 20-41
Se muere tu abuela, la que te llevaba a entrenar en colectivo.
- Juego con su nombre en la muñeca | Miraste para arriba en el primer minuto. La gente entendió. {h8 c-2}
- Me tomo unos días | Volviste cuando pudiste. {c5 l5}
- Le dedico un gol y me guardo la camiseta | 45 | Lo hiciste. No hizo falta explicar nada. {h9 c6 g1} | No se dio. Igual la tenés guardada. {c2}
# familia 18-30 X
Es tu primera Navidad lejos de casa.
- Traigo a toda la familia | Dieciséis personas y un solo baño. {c11 p-9}
- La paso con el plantel | Te enseñaron un brindis que no entendiste. {c4 d3}
- Me voy dos días sin avisar | 30 | Nadie se enteró. Comiste vitel toné. {c10} | Se enteraron por una foto de tu tía. {d-10 c3}
# casa
Hace meses que dormís mal.
- Lo hablo con el psicólogo del club | Le pusiste nombre a lo que te pasaba. {c11}
- Ya se va a pasar | 30 | Se pasó. {c3} | No se pasó. {c-8 n-1}
- Saco el teléfono del dormitorio | Parecía una pavada. No lo era. {c7 f3}
# casa 20-41
Tenés un día libre.
- Pesca y teléfono apagado | No sacaste nada. Fue el mejor día del mes. {c7}
- Gimnasio | El cuerpo no pregunta qué día es. {f4 c-1}
- Siesta de cuatro horas | Te despertaste sin saber el año. {f3 c3}
# casa
Encontrás un perro en la puerta del predio.
- Me lo llevo | Le pusiste Granate. Te esperó en cada vuelta. {c9 h3}
- Lo adopta el club | Vive en la utilería y come mejor que vos. {c4 h2}
- Busco a los dueños | Era de una nena del barrio. Te dibujó con superpoderes. {h6 c6}
# casa 22-41 p>100
Te anotás en un curso de técnico.
- Lo hago los lunes | Empezaste a entender por qué te gritaban. {n4 c3}
- Lo dejo a la segunda clase | Mucho pizarrón. {c-1}
- Le pido al ayudante que me enseñe él | Aprendiste más en el café que en el aula. {n3 d4}
# casa 19-35
Te volvés fanático de los videojuegos. Duermen poco vos y la consola.
- Me pongo horario | Fallaste solo un par de veces. {c3 f1}
- Una partida más | 30 | Hiciste un amigo en Corea. {c4 f-3} | Te dormiste en la charla técnica. {d-8 f-4}
- Armo un torneo con el plantel | Ganó el arquero suplente. Nadie lo soporta. {d4 c5}
# casa p>300
Podés comprarte el auto de tus sueños.
- Lo compro | 50 | Lo cuidás más que a las rodillas. {p-160 c6} | Primer lavadero, primer rayón. Y una foto que cayó mal. {p-160 h-5}
- Sigo con el de siempre | En el estacionamiento no hay dónde ponerlo igual. {h4 c1}
- Compro uno usado y lindo | Anda perfecto y te sobró plata. {p-45 c4}
# plata p>80
Un compañero te cuenta de una inversión que rinde el triple.
- Pongo todo | 12 | Contra todo pronóstico, salió. {p180} | Era demasiado bueno. {p-70 c-8}
- Pongo un poco | 25 | Te pagaste las vacaciones. {p12} | Perdiste poco y aprendiste mucho. {p-10 c-1}
- No entiendo, no entro | Te salvaste sin saberlo. {c3}
# plata p>200
Te ofrecen un terreno para hacer canchas de alquiler.
- Lo compro | 65 | Lleno todos los días desde las seis. {p150 c4} | Se inunda cuando llueve. Llueve seguido. {p-80}
- Prefiero no | Guardaste para más adelante. {p10}
- Lo compro con dos compañeros | 75 | Menos ganancia y menos dolores de cabeza. {p60 c3 d2} | No se ponen de acuerdo ni en el color de la red. {p-25 c-2}
# plata pj>25
Una marca de botines te ofrece contrato.
- Firmo con la que paga más | Son duros como madera. {p70 f-2}
- Firmo con la que me queda cómoda | Cobrás menos y no te enterás de que los tenés puestos. {p25 f3}
- Pido botines para toda la Novena | 55 | Aceptaron. Cuarenta pibes estrenaron el mismo día. {h9 c5 p10} | Dijeron que no. Firmaste igual. {p35}
# plata pj>50 L
Se termina tu contrato y el club te ofrece menos de lo que esperabas.
- Firmo igual, por la camiseta | El anuncio explotó de corazones granates. {h12 p20}
- Pido un poco más | 55 | Llegaron a un acuerdo. {p110 h1} | Se estiró meses y jugaste poco. {h-7 l10}
- Firmo con un premio por partidos | 60 | Jugaste casi todo y cobraste más. {p140 h4} | No llegaste por dos partidos. {p15 c-4}
# plata pj>50
Te invitan a una publicidad de yerba.
- Voy | Repetiste "qué rico" cuarenta veces. {p30 h2}
- Dono lo que me pagan al merendero | Volviste todos los meses. {h9 c6}
- Voy con mi abuela | Se comió la cámara. Ahora tiene su propio contrato. {p20 h6 c5}
# plata
Hacés cuentas y no sabés en qué se fue la plata del año.
- Contrato una contadora | Encontró tres débitos que no eran tuyos. {p20 c3}
- El año que viene me ordeno | Lo mismo dijiste el anterior. {p-15}
- Me pongo un sueldo y guardo el resto | Dolió tres meses. Después, ni te enteraste. {p30 c2}
# coima pj>35
Un desconocido te espera en el estacionamiento: 200 mil dólares por hacerte amonestar antes del minuto 20.
- Lo denuncio | Lo contaste ese mismo día. Fuiste a declarar y te aplaudieron. {h10 c6 d5}
- Le digo que no y me voy | No volviste a verlo. {c2}
- Agarro la plata | 50 | Nadie se enteró. Vos sí. {p200 c-12 tur1} | Había una cámara. Suspensión y vergüenza. {h-24 d-16 l45 c-10}
# coima pj>60 24-41
Última fecha. Alguien de otro club que se juega el descenso te ofrece un "incentivo" para que ganen.
- Lo rechazo y aviso al club | El presidente te llamó para agradecerte. {d8 h6}
- Lo acepto, total queremos ganar | 45 | Ganaron, cobraste y te quedó un gusto raro. {p60 c-7 tur1} | Salió en todos lados. {h-14 d-10 l20}
- Lo cuento delante de todo el plantel | Nadie quiso saber nada. Jugaron por la camiseta y ganaron. {d6 h7 c3}
# coima DEF,ARQ pj>45
Un mensaje de un número desconocido: "Con que hoy les hagan dos goles, te arreglamos la vida".
- Lo muestro en el vestuario | Lo leyeron en voz alta y salieron a comerse la cancha. Terminó en cero. {h7 d9}
- Bloqueo el número | Jugaste mirando el teléfono de reojo. {c-3}
- Contesto que sí | 35 | No hizo falta nada: les hicieron dos igual. {p150 c-14 tur1} | Lo tenía la fiscalía. {h-28 d-20 l70 c-12}
# coima 19-41
Una página de apuestas te pide que publiques un código con descuento.
- No promociono apuestas | Te escribió una madre para darte las gracias. {h7 c4}
- Lo publico | 50 | Buena plata, muchos enojos. {p80 h-6} | Te lo hicieron borrar y pagaste una multa. {p-20 h-7 d-4}
- Le contesto que mejor hagan una campaña contra la ludopatía | La publicó medio país. {h10 c5}
# coima turbio
Se abre una investigación por apuestas y aparece tu nombre en un chat.
- Cuento toda la verdad | Te bajaron la sanción por colaborar. {l25 c8 h-6 d-4 tur-1}
- Niego todo | 40 | No pudieron probarlo. {c-6} | Había más chats. {l70 h-22 d-18 c-10 tur-1}
- Consigo un buen abogado | 55 | Aclaró tu parte y pagaste una multa. {p-60 h-3 d-3 tur-1} | Lo encontraron todo igual. {p-60 l40 h-14 d-10 tur-1}
# coima pj>20
Un compañero te confiesa que apostó en un partido nuestro.
- Lo acompaño a contarlo | Fue difícil. Le salvaste la carrera. {c6 d4}
- Me callo | 50 | No pasó a mayores. {c-5} | Te preguntaron si sabías. Sabías. {d-9 h-5}
- Le digo que tiene que contarlo él | Le diste una semana. Lo contó al tercer día. {c4 d2}
# coima 20-41
Un dirigente de otro club te ofrece plata por firmar en secreto, con tu contrato vigente.
- Le aviso a Lanús | Quedaste como un señor. {h8 d4}
- Firmo y me hago el distraído | 35 | Cobraste y después se cayó todo. {p90 c-5} | Se filtró la foto. {h-18 d-8 p90}
- Grabo la llamada y la entrego | Lo suspendieron a él. Vos dormiste tranquilo. {h7 c4 d2}
# cancha CAM pj>12 x2
Último minuto, empate, penal para nosotros. El encargado no quiere patear.
- Lo pateo al medio | 72 | El arquero se tiró. Gol y triunfo. {h8 g1 c4} | Se quedó parado. Qué bronca. {h-5 c-4}
- Lo pateo al ángulo | @tiro 62 | Imposible de atajar. {h11 g1 n1 c4} | Se fue por arriba. {h-5 c-4}
- Que lo patee otro | Lo metió un compañero. Festejaste igual. {d-2}
# cancha CAM pj>15
Hay tiro libre en la puerta del área y tres quieren pegarle.
- Lo pido yo | @tiro 40 | Pasó por arriba de la barrera y se clavó. {g1 h8 n1} | Pegó en la barrera. En la cara de uno. {c-2}
- Armo la jugada preparada | 50 | Salió como en la práctica. {a1 d7} | Nadie se acordaba de la jugada. {d-2}
- La pincho por afuera | @tiro 42 | Golazo. El arquero ni se movió. {g1 h10 n1} | Se fue cerca. Aplaudieron igual. {h1}
# clasico CAM pj>10 L
Gol tuyo en el clásico. ¿Cómo lo festejás?
- Me saco la camiseta | Amarilla y foto para siempre. {h12 g1}
- Dedo a la boca, mirando a la visita | 60 | La gente lo pintó en una bandera. {h16 g1} | Te expulsaron y te dieron dos fechas. {h7 g1 l5 d-4}
- Abrazo con todos | El técnico lo puso de ejemplo. {h7 d5 g1}
# cancha CAM pj>40
Racha mala. La platea silba cada vez que la tocás.
- La pido más | @gambeta 50 | La diste vuelta y terminaron aplaudiendo. {h9 n2 c5} | Erraste dos y te sacaron. {h-5 d-4 c-5}
- Juego simple | El tiempo acomodó las cosas. {n1 c1}
- Le pido al técnico jugar en otro lado | 50 | Con aire nuevo volviste a ser vos. {n2 c5} | Te dijo que había que bancársela. {c-3}
# cancha CAM pj>30
Partido de copa en la altura. Falta el aire y vamos empatando.
- Presiono igual | @sprint 45 | Forzaste el error y ganamos. {h9 n2} | Terminaste acalambrado. {f-5}
- Bajo un cambio | Empate y a casa. Buen negocio. {d4}
- Pido la pelota y la escondo | @jueguitos 55 | La tuviste medio partido. Se desesperaron. {d6 h5 n1} | Se te fue larga y te quedaste sin aire. {f-4}
# cancha CAM pj>8
El árbitro te cobra una falta que no fue.
- Protesto | 25 | Se dio cuenta y compensó en la siguiente. {h2} | Amarilla. Era la quinta. {l3 d-3}
- Sigo jugando | Recuperaste la pelota a los diez segundos. {d3 n1}
- Le hago un chiste | 60 | Se rió. Las siguientes fueron para nosotros. {c3 d1} | No le causó gracia. {d-2 l2}
# cancha CAM pj>20
Un rival se queda en el piso y tenés la pelota para seguir.
- La tiro afuera | Te aplaudieron las dos tribunas. {h5 c4}
- Sigo la jugada | 55 | Gol. El otro se levantó corriendo. {a1 h1 c-2} | Se armó una pelea de veinte personas. {l4 d-3}
- Le pregunto si está bien | Estaba bien. Te dio la mano y te avisó de un fuera de juego. {c4 h3}
# cancha CAM pj>5
El defensor rival te habla todo el partido.
- Me río | Se volvió loco solo. Lo echaron a los setenta. {c5 d3}
- Le contesto | 35 | Lo dejaste callado delante de todos. {h4} | Te sacó del partido. {c-5 n-1}
- Le hago un caño | @gambeta 48 | No habló más. {h9 c5 n1} | Habló el doble. {c-4}
# cancha CAM pj>25
Nos quedamos con diez a los veinte minutos.
- Corro por dos | @sprint 60 | Sacaron un empate que valió como un triunfo. {h8 d7 f-4} | Llegaste muerto y perdimos sobre la hora. {f-6}
- Ordeno al equipo | Dos líneas de cuatro y a sufrir. Salió bien. {d8 n1}
- Pido la pelota para dormir el partido | @equilibrio 55 | La tuviste contra el banderín como si fuera tu casa. {d7 h6} | Se cansaron de esperarte y te la sacaron. {d-4 f-2}
# cancha CAM pj>10
Entrás a los 75 con el partido trabado.
- Voy a todas | 50 | Cambiaste el partido en quince minutos. {h6 a1 d6} | Amarilla y poco más. {d-1}
- Cuido la pelota | El técnico te levantó el pulgar. {d5}
- Busco una sola jugada y espero | @pase 48 | Apareció en el minuto 88. Pase y gol. {a1 h8 d4} | No apareció. {c-1}
# cancha CAM
Llueve tanto que la pelota no rueda.
- La levanto y juego largo | De un pelotazo tuyo salió el gol. {a1 d3}
- Insisto por abajo | 30 | Hiciste un caño en un charco. {h7} | Se te quedó en el agua y salió la contra. {d-4}
- Me tiro al piso en todas | Terminaste irreconocible. La gente, encantada. {h7 f-3}
# clasico pj>20 L
Semana de clásico. Un hincha te pide que prometas un triunfo.
- Lo prometo | 50 | Ganamos. Te llevaron en andas. {h14 c4} | Perdimos. Te lo recordaron con creatividad. {h-10 c-4}
- Prometo dejar todo | Eso siempre se puede cumplir. {h4}
- Le digo que venga a verlo al lado del banco | Gritó más que el técnico. {h6 c3}
# cancha pj>90 x2
Final. En la charla técnica todos te miran a vos.
- Hablo yo | 65 | Salieron a comerse la cancha. {d4 h4 t12} | Se te quebró la voz. Valió igual. {h4 t3}
- Pongo un audio de las familias | No quedó nadie sin llorar. {d5 t7}
- Leo en voz alta la carta de un hincha | Tenía nueve años y peor letra que el médico. Salieron llorando y corriendo. {h6 d3 t9}
# cancha CAM pj>15
Vas ganando y faltan cinco. ¿Banderín del córner o segundo gol?
- Banderín | Te pegaron cuatro patadas y ganamos. {d6 f-1}
- Voy a buscar el segundo | 40 | Lo hiciste. {g1 h7} | Contra, empate y charla larga. {d-9 h-4}
- Se la doy al pibe que debuta | 55 | Gol del pibe. Te abrazó como a un padre. {a1 h8 c5} | La perdió. Le diste una palmada. {c3 d-1}
# hinchada pj>20
Un nene te reconoce en el barrio y te pide los botines.
- Se los doy | Volviste a tu casa en medias. La foto dio la vuelta. {h8 c4}
- Le firmo la remera | No se la sacó por una semana. {h4 c2}
- Lo invito a patear un rato en la plaza | Te hizo dos goles. Lo van a contar toda la vida. {h9 c5}
# hinchada h>65 pj>140 L
Los hinchas juntan plata para pintarte en un mural cerca de la cancha.
- Voy a pintar con ellos | Quedaste lleno de pintura granate. {h11 c7}
- Les mando una camiseta firmada | La enmarcaron al lado del mural. {h6}
- Pido que pinten también a los utileros | El mural quedó más grande y más lindo. {h9 d4 c4}
# hinchada pj>25 L
Una peña del interior te invita a su asado, a 500 kilómetros.
- Voy manejando | Llegaste al postre. No te dejaron ir hasta las seis. {h8 c5 f-1}
- Mando un video | Lo pasaron en la pantalla del salón. {h3}
- Le digo a medio plantel que venga | Fueron nueve. El asado, no alcanzó. {h11 d3 c6 f-2}
# hinchada L
Una jubilada te espera todos los jueves en la puerta del predio con una torta.
- Bajo a charlar siempre | Se llama Elsa. Vio jugar a todos. {h5 c7}
- Bajo la ventanilla y agradezco | La torta era de ricota. {h2 c2 f-1}
- La invito a la platea | Te gritó indicaciones todo el partido. Tenía razón en varias. {h7 c5}
# hinchada pj>40 L
Un grupo te increpa a la salida después de tres derrotas.
- Bajo y hablo | 60 | Terminaron dándose la mano. {h9} | Se puso feo. Te sacó la seguridad. {c-7}
- Salgo por la otra puerta | Lo filmaron. {h-6}
- Los invito a ver una práctica | 65 | Vieron cómo trabajan. Se fueron en silencio. {h7 d2} | Gritaron durante la práctica también. {d-4}
# hinchada pj>60 L
Te piden que tu camiseta se sortee para el club del barrio.
- Dono dos | Con la rifa pintaron los vestuarios. {h7 c4}
- Dono una y voy al sorteo | Terminaste atajando penales con los chicos. {h9 c5}
- Dono el par de botines del último gol | Están en una vitrina del buffet, al lado de las medialunas. {h8 c4}
# hinchada L pj>15
La hinchada te hace una canción y rima mal.
- La canto en la cancha | Ahora la cantan hasta los rivales. {h9 c3}
- Pido que cambien la rima | 50 | Quedó peor, pero la escribieron con vos. {h6} | Te hicieron otra, más mala. {h-1 c2}
- La canto yo primero en redes | Cuatrocientas mil vistas. Desafinás. {h7 c3}
# hinchada pj>70 L
Las inferiores juegan una final un domingo a la mañana. Vos jugaste el sábado.
- Voy igual | Los pibes te vieron y ganaron. {h7 c4 f-1}
- Les mando un audio | Lo escucharon en ronda. {h4}
- Les llevo facturas para el entretiempo | Ganaron. Dicen que fue por las de dulce de leche. {h7 c5 p-1}
# hinchada L pj>80
Te piden que hables con los pibes de las inferiores.
- Voy todas las semanas | Te tienen de póster. {h7 d3 c3 f-1}
- Voy una vez | Se sacaron fotos y listo. {h3}
- Les organizo un torneo con árbitros del plantel | El nueve cobró tres penales que no eran. {h6 d5 c4}
# prensa pj>40
Una frase tuya se hace viral, sacada de contexto.
- Aclaro en un video | 60 | Quedó como una anécdota. {h4} | Lo empeoraste. {h-6 c-3}
- Dejo que pase | A los tres días hablaban de otra cosa. {h-1 c1}
- Me río y hago una remera con la frase | Se agotó. Lo recaudado fue al merendero. {h7 c4}
# prensa pj>15
Conferencia de prensa después de perder 4 a 0.
- Doy la cara | Te respetaron hasta los que venían a matarte. {h7 d3}
- Culpo al árbitro | 30 | Tenías razón y lo reconocieron. {h4} | Te suspendieron una fecha. {l3 h-2}
- Que hable otro | Se notó quién no estaba. {h-5}
# prensa pj>30
Un periodista te pregunta por la interna del vestuario.
- No hay ninguna interna | No te creyó nadie, no pasó nada. {d2}
- Cuento la verdad | 30 | Destapaste la olla y sirvió. {h4 c3} | Tenías que haberte callado. {d-11 c-4}
- Hablo del clima | Se rió hasta el camarógrafo. {h4 c2}
# prensa pj>50
Te invitan a un programa a cantar disfrazado.
- Voy vestido de pollo | Récord de vistas. {h7 p10 c3}
- No, gracias | Fue otro. Le fue pésimo. {c1}
- Voy, pero canta otro y yo hago la mímica | 50 | Nadie lo notó. Casi nadie. {h4 p10} | Se cortó la música. {h3 c-5}
# redes pj>10
Un hincha te insulta en cada foto.
- Lo invito a un entrenamiento | Resultó un tipo macanudo. Hoy te defiende. {h7 c5}
- Lo bloqueo | Se abrió otra cuenta. {c-1}
- Le contesto | 25 | La respuesta fue tan buena que la imprimieron en remeras. {h9} | Fue nota en seis portales. {h-7 c-4}
# redes pj>20
Circula que te vas a otro club. Es mentira.
- Subo una foto con la camiseta | Clarito. {h7}
- Dejo la duda | 45 | Te mejoraron el contrato. {p60} | Se enojaron todos, incluido el técnico. {h-7 d-4}
- Lo desmiento con el club, con fecha y firma | Comunicado corto. Tema terminado. {h4 d4}
# prensa pj>60
Un canal quiere hacer un documental de tu vida.
- Acepto | Tu vieja se robó todas las escenas. {p40 h6 c3}
- Todavía no hice nada | Humilde. Te llamaron de nuevo al año. {h4}
- Que lo hagan sobre las inferiores | Ganó un premio. Salís en dos minutos, atrás. {h8 c5 d2}
# redes 18-30
Te hacen un meme con una caída ridícula.
- Lo publico yo | Ganaste diez mil seguidores y un apodo. {h6 c3}
- Pido que lo bajen | Lo vieron el triple. {h-3 c-3}
- La repito a propósito en la siguiente fecha | 55 | La tribuna se murió de risa. {h8 c4} | Esta vez te dolió de verdad. {f-4 h3}
# prensa pj>30
Te dan el premio al mejor de la fecha y una heladera chica.
- Se la doy al utilero | Tiene la gaseosa más fría del predio. {d4 c4}
- Me la llevo | Entran justo dos milanesas. {c2}
- La sorteo entre los socios | La ganó un jubilado. La usa para las milanesas de los nietos. {h6 c2}
# medico 19-41 x2
Sentís una molestia en la rodilla y el sábado hay partido.
- Juego infiltrado | 40 | Aguantaste los noventa. El vestuario te respeta. {d8 h4 f-4} | Se rompió. Varios meses afuera. {f-12 l50 n-2 c-6}
- Aviso y paro | Tres semanas y a otra cosa. {l10 d-2}
- Juego un tiempo solo | 60 | Cuarenta y cinco minutos bien administrados. {d5 f-2 h2} | Alcanzó para que se rompiera algo. {f-8 l25 c-3}
# medico
Golpe en la cabeza a los treinta minutos. Decís que estás bien.
- Salgo igual, por las dudas | El médico te abrazó. {f3 c2 l3}
- Sigo | 45 | No pasó nada. {h3} | No te acordás del segundo tiempo. {f-7 l12 c-4}
- Pido que me revisen y decido después | El médico decidió por vos. Y decidió bien. {f2 c3 l2}
# medico 22-41
El médico propone operarte del tobillo que te molesta hace un año.
- Me opero ahora | Dos meses y tobillo nuevo. {l22 f9}
- Espero al receso | 55 | Llegaste. {f5} | No llegaste. {f-7 l25}
- Pido otra opinión | 60 | No hacía falta operar: diez días de pileta. {f6 l5} | Era lo mismo, pero perdiste un mes. {f4 l24}
# medico 20-41
Un kinesiólogo del barrio jura que te cura con las manos.
- Pruebo | 45 | No sabés qué hizo, pero funcionó. {f7} | No sabés qué hizo, y ahora te duele el otro lado. {f-6}
- Con el del club estoy bien | Más lento y más seguro. {f3}
- Lo llevo a que hable con el del club | 50 | Se pasaron trucos. Salieron ganando los dos. {f6 c2} | Discutieron una hora sobre tu tobillo. {c-1 f1}
# medico
Gripe fuerte la noche anterior.
- Juego con fiebre | 35 | Quedó como anécdota heroica. {h7 f-3} | Contagiaste a medio equipo. {d-7 f-4}
- Aviso y me quedo en la cama | Sopa y cuatro partidos por la tele. {f2}
- Voy al banco, por si hace falta | Entraste cinco minutos, con bufanda. {h4 d4 f-1}
# medico 21-41
Te desgarraste y querés volver antes.
- Respeto los tiempos | Volviste entero. {f4 c-1}
- Vuelvo una semana antes | @equilibrio 40 | Volviste y ganamos. {h6 d3} | Te desgarraste arriba del desgarro. {l25 f-6 c-5}
- Pido una máquina nueva que usan en Europa | 60 | Volviste diez días antes y sin dolor. {f5 h2 p-6} | Cara, ruidosa y no hizo nada. {p-10}
# medico 18-41
Un suplemento que tomaste no figura en la lista permitida.
- Lo dejo y aviso al médico | Era inofensivo, pero hiciste bien. {d3 c1}
- Me hago el tonto | 60 | No pasó nada. {c-4} | Saltó en el control. {l40 h-9 d-8}
- Pido que analicen el frasco | Estaba todo en regla. Ahora lo anotan en una planilla. {c3 d3}
# medico 24-41
Te proponen yoga para las lesiones.
- Voy dos veces por semana | Ya te tocás la punta de los pies. {f7 c3}
- Eso no es para mí | Tu isquiotibial opinó distinto. {f-3}
- Armo un grupo con los más grandes | Son cinco. El central ronca en la relajación. {f6 c4 d2}
# medico
Se te parte un diente en una pelota dividida.
- Lo busco en el pasto y sigo | Lo encontró el árbitro. {h8 f-1}
- Salgo a que me vean | Quedó mejor que antes. {c1 p-1}
- Me pongo uno de oro | 50 | Ahora es tu marca. {h5 p-2} | Tu vieja no te habló por dos días. {c-3 p-2}
# grande 30-41
Pasaste los treinta. La nutricionista te arma un plan en serio.
- Lo sigo al pie de la letra | Te sentís de 25. {f9}
- El asado no se negocia | El vestuario te banca, la balanza no. {f-4 c4}
- Lo sigo de lunes a viernes | El sábado es sagrado. {f5 c3}
# grande 30-41 x2
Un pibe de 19 juega en tu puesto y la rompe.
- Le enseño todo | Se lo ganó, y lo dice en cada nota. {h7 d5 c4 l8}
- Le peleo cada minuto | 50 | Te mantuvo joven. {n3 f2 d3} | Te ganó el puesto. {d-8 l18}
- Le propongo jugar juntos | @pase 52 | Se entendieron de memoria. {d7 h5 n2 a1} | No entraban los dos. Salió uno. {l8 c-2}
# grande CAM 31-41
El técnico quiere cuidarte y ponerte media hora por partido.
- Acepto | Rendís más en treinta que otros en noventa. {f6 d6 l12}
- Quiero jugar siempre | 45 | Le demostraste que podés. {d5 h4} | El cuerpo pasó la factura. {f-7 l12}
- Le pido ser el primero en entrar siempre | 65 | Entrabas y cambiaba el partido. {h7 d5 l8 f4} | Entrabas cuando ya estaba todo dicho. {l14 c-3}
# grande 31-41
Te cuesta recuperarte. Te recomiendan bañarte en hielo.
- Todos los días | Gritás menos que el primer mes. {f7}
- Prefiero agua caliente | Es más lindo. No sirve. {c4 f-1}
- Convenzo a todo el plantel de hacerlo | Veinte tipos gritando a la vez. Une mucho. {f5 d4 c3}
# grande 32-41 pj>100 L
La dirigencia te pregunta si querés trabajar en el club cuando dejes.
- Sí, en inferiores | Ya tenés silbato con tu nombre. {c8 h4}
- Todavía soy jugador | Lo dijiste con una sonrisa. {n1 c2}
- Le digo que quiero ser el técnico | Se rieron. Uno lo anotó. {d3 c5 h2}
# grande 30-41
Un compañero de 20 te dice "señor".
- Lo corro por toda la cancha | Lo alcanzaste. {f3 c5}
- Le cuento cómo era antes | Se durmió, pero con respeto. {c3 d2}
- Le digo que me corresponde la ventanilla del micro | La recuperaste para siempre. {c6}
# grande CAM 31-41
En los videos se ve que llegás medio metro tarde.
- Me paro mejor | Corrés menos y llegás antes. {n4}
- Entreno velocidad | 40 | Recuperaste ese medio metro. {n3 f3} | Se quejó el gemelo. {f-5 l10}
- Le pido a un compañero que me hable más | Te avisa de todo. A veces, de más. {n3 d3}
# grande 33-41 L
Vas camino a tu última temporada fuerte y el club te hace un homenaje.
- Invito a los que me hicieron el camino | Había tres generaciones en la cancha. {h9 c9}
- Pido que sea simple | Una plaqueta y un abrazo largo. {h5 c6}
- Pido que jueguen mis amigos del barrio | 60 | Ganaron los de panza. Fue hermoso. {h10 c11} | Uno se desgarró en el calentamiento. {h6 c7}
# arquero ARQ pj>8 x2
Definición por penales. Quinto tiro del rival: si lo atajás, pasamos.
- Me tiro a la derecha | 42 | ¡Lo sacaste! Te llevaron en andas. {h13 n2 c5} | Fue al otro lado. Nadie te reprocha nada. {c-2}
- Espero hasta el final | @atajar 44 | Aguantaste y lo tapaste con el pie. {h13 n2 c5} | Pateó al ángulo. {c-2}
- Le miro el pie de apoyo y vuelo | @atajar 46 | Mano cambiada. Lo van a pasar mil veces. {h14 n3 c6} | Le adivinaste, pero llegó un segundo tarde. {h1}
# arquero ARQ
Centro pasado con mucha gente en el área.
- Salgo a buscarlo con los puños | 60 | La sacaste hasta la mitad de la cancha. {n3 d5} | Le erraste y fue gol. {h-6 c-4}
- Me quedo en la línea | 55 | Te cabeceó al cuerpo. {d2} | Cabeceó cómodo. {d-5}
- Salgo y la embolso | @atajar 52 | Con las dos manos. El área es tuya. {n3 d6 h4} | Se te resbaló. Fue gol. {h-6 c-4}
# arquero ARQ
El técnico te pide salir jugando desde el área, aunque presionen.
- Salgo jugando | 60 | Te animaste y el equipo creció. {n5 d6} | La perdiste en el área. Gol. {h-7 c-4 d1}
- Pelotazo cuando hace falta | La tribuna, tranquila. {h3 d-3}
- Cambio el ritmo: corta, corta y larga | @pase 55 | Los dejaste a mitad de camino. {n5 d5 h3} | La tercera la leyeron. {d-3 h-2}
# arquero ARQ pj>5
Se te escurre una pelota fácil y es gol.
- Pido la siguiente enseguida | Atajaste tres más. La gente te aplaudió. {c6 h4}
- Me quedo pensando en eso | Lo soñaste una semana. {c-7}
- Le hago una broma a la tribuna y sigo | 55 | Se rieron con vos. {h5 c5} | No era el momento. {h-5 c-2}
# arquero ARQ
Mano a mano con el delantero desde la mitad de la cancha.
- Salgo a achicarle | @atajar 55 | Le tapaste todo el arco. {h7 n2} | Te la picó. {h-3}
- Lo espero | 45 | Dudó y le ganaste. {n2 d3} | Definió tranquilo. {d-2}
- Me la juego con los pies fuera del área | 40 | Se la sacaste como un defensor. {h9 n2} | Roja directa. {l5 d-6}
# arquero ARQ
El preparador de arqueros te propone cien pelotas de media distancia después de cada práctica.
- Las cien | Dormís con los guantes marcados. {n5 f-2}
- Cincuenta y estiro | Menos pelotas, mejores manos. {n3 f1}
- Cincuenta con los ojos tapados un segundo | 55 | Empezaste a llegar antes. {n6} | Un pelotazo en la nariz. {n2 f-2 c1}
# arquero ARQ pj>15
Minuto 94, perdemos por uno, córner para nosotros.
- Voy a cabecear | @cabezazo 12 | ¡GOL DEL ARQUERO! Lo van a contar tus nietos. {g1 h20 c10} | Contra y otro gol, con el arco vacío. {h-2 c-2}
- Me quedo | El córner no salió. Nunca vas a saber. {c-1}
- Mando a todos y me quedo en la mitad | @quite 50 | Cortaste la contra y de ahí vino el empate. {h9 a1 d5} | Te pasaron de largo. {h-2 d-2}
# arquero ARQ
Traen otro arquero, con más nombre que vos.
- Entreno con él como un hermano | Aprendiste y no perdiste el arco. {n4 d4 c3}
- Le hago la guerra | 45 | Te quedaste con el puesto. {d6} | El técnico se cansó de los dos. {d-9}
- Le pido que me enseñe lo que sabe | Salió un lunes de cada semana. Mejoraste los dos. {n5 c2}
# arquero ARQ pj>10
El sol te da de frente todo el primer tiempo.
- Pido una gorra | Atajaste como en los años 60. {h4 n1}
- Me la banco | 55 | Zafaste. {d1} | Una pasó entre tus manos y el sol. {c-4 h-2}
- Cambio de arco en el sorteo del segundo tiempo | 60 | El sol le tocó a ellos. Gol nuestro. {d5 c3} | Se nubló justo. {c-1}
# arquero ARQ pj>20
Estudiás los penales del rival en video toda la noche.
- Me escribo todo en la botella | 60 | Coincidió tres de tres. {h9 n2} | Cambiaron todos los pateadores. {c-1}
- Confío en el instinto | @atajar 45 | Volaste al lado justo. {h6} | Volaste al lado contrario. {c-2}
- Miro cómo patean cuando están nerviosos | @atajar 50 | Le leíste la cara. Atajada. {h9 n3} | Cara de póker. Gol. {c-1}
# arquero ARQ
Los guantes nuevos vinieron con otra textura.
- Los uso igual | 50 | Se te pegan todas. {n3} | Se te escapan todas. {n-1 c-3}
- Vuelvo a los rotos de siempre | Con cinta y todo, no fallan. {c3}
- Se los regalo al arquero de la Quinta | Le quedan bárbaros. Te mandó un video. {h3 c4}
# arquero ARQ pj>30
Llevás 500 minutos sin recibir goles.
- No miro el número | Llegaste a los 700. {h9 c4}
- Lo celebro en redes | 35 | Te bancaste la presión. {h7} | Gol a los cuatro minutos del partido siguiente. {c-4 h-1}
- Le doy el crédito a la defensa | Te invitaron a comer los cuatro. {d6 c4 h4}
# arquero ARQ
Un defensor tuyo te pide que no le grites tanto.
- Lo hablo y bajo el tono | Ahora se entienden con la mirada. {d5 n1}
- Es por su bien | 50 | Le sirvió. {n1} | Dejó de darte pases. {d-4}
- Le propongo que grite él | Resultó tener voz de tenor. {c4 d3 n1}
# arquero ARQ pj>12
Te tiran un encendedor desde la tribuna visitante.
- Se lo doy al árbitro | Pararon el partido cinco minutos y te calmaste. {c2}
- Lo guardo de recuerdo | Lo usás para la parrilla. {h5 c3}
- La devuelvo con una reverencia | 50 | Hasta ellos se rieron. {h7 c3} | Tiraron algo más grande. {c-3 f-1}
# arquero ARQ 28-41
Te piden que entrenes a los arqueros de la Novena.
- Los martes | Uno ya sale mejor que vos en los centros. {c6 h4}
- Cuando me retire | Te lo van a volver a pedir. {c1}
- Les grabo ejercicios en video | Los miran en todo el país. {h6 c3 p4}
# arquero ARQ
Pelota atrás de un compañero. ¿La agarro con la mano?
- La reviento | Fea, pero segura. {d2}
- La agarro, no fue a propósito | 35 | El árbitro opinó lo mismo. {c2} | Indirecto en el área y gol. {d-6 h-4}
- La paro con el pecho y salgo | @equilibrio 50 | Saliste caminando. Ovación y un infarto en el banco. {h9 n2} | Te la sacaron en la línea. {h-7 d-5}
# arquero ARQ pj>25
El delantero rival te pisa la mano a propósito.
- Me levanto y sigo | Le atajaste dos después. {h6 c4}
- Lo encaro | 30 | Se achicó. {h5} | Roja para los dos. {l6 d-4}
- Le doy la mano antes del saque | No se lo esperaba. Erró las tres siguientes. {c4 h3 n1}
# arquero ARQ
Pasás diez partidos en el banco.
- Aliento desde afuera como loco | Cuando te tocó, el plantel jugó para vos. {d7 c3}
- Pido una charla | 50 | Te prometió la copa y cumplió. {d5} | Te prometió la copa y no cumplió. {c-5}
- Ataco cada práctica como si fuera el domingo | @atajar 55 | No te hicieron un gol en toda la semana. Vas de titular. {d10 n3} | Una semana para olvidar. {d-2 c-2}
# arquero ARQ pj>40
Atajaste un penal y el árbitro lo hace patear de nuevo por adelantarte.
- Me tiro al mismo lado | 38 | ¡La atajaste dos veces! {h15 n2} | Cambió el palo. {c-2}
- Me tiro al otro | @atajar 38 | ¡La atajaste dos veces! {h15 n2} | Repitió el palo. {c-2}
- Lo miro y le señalo un palo | @atajar 42 | Cayó. ¡Atajada! {h16 n2 c4} | No miró. {c-2}
# defensa DEF x2
El delantero rival se te va solo. Sos el último.
- Lo bajo | Roja, pero el resultado se mantuvo. {h5 d1 l4}
- Aguanto y le cierro el arco | @quite 50 | Se la sacaste limpia. Ovación. {h8 n3} | Te gambeteó y fue gol. {h-5 c-3}
- Le tiro el cuerpo sin falta | @quite 50 | Se la sacaste limpia. Ovación. {h9 n3} | Pasó y definió. {h-5 c-2}
# defensa DEF
El técnico quiere que salgas jugando entre dos rivales.
- Me animo | @pase 60 | Rompiste la primera línea. {n4 d6} | La perdiste y casi nos cuesta el partido. {h-5}
- La reviento a la tribuna | Aplausos y una pelota menos. {h4 d-3}
- Le doy una pared al cinco | @pase 58 | Salieron tocando, como en un picado. {n4 d7 h2} | La devolvió corta. Casi. {d-3}
# defensa DEF
Te toca marcar al goleador del campeonato.
- Encima todo el partido | @quite 55 | No la tocó. {n4 h7} | Hizo uno y te sacó una amarilla. {d-3}
- En zona y con ayuda | Se aburrió. {d6 n1}
- Le hablo todo el partido de su suegra | 50 | Terminó discutiendo con el juez de línea. {h6 d3 c3} | Te contestó con un gol. {c-3 d-2}
# defensa DEF
Córner a favor en el minuto 88.
- Voy a cabecear | @cabezazo 35 | Frentazo y gol. {g1 h10} | Volviste corriendo sesenta metros. {f-2}
- Me quedo cuidando | Cortaste la contra. {d5}
- Voy al segundo palo | @cabezazo 46 | Solo, de frente y adentro. {g1 h11 n1} | Te ganaron el salto. {f-1}
# defensa DEF pj>8
Hacés un gol en contra.
- Pido la pelota y sigo | A los veinte minutos empatamos con un pase tuyo. {c6 a1}
- Me hundo | Te sacaron en el entretiempo. {c-8 d-3}
- Se lo dedico al compañero que más me carga | 55 | La risa los despertó. Empataron. {c5 d3 h2} | No se rió nadie. {c-4}
# defensa DEF
Tu compañero de zaga es bueno, pero no habla.
- Hablo yo por los dos | Quedaste ronco y salieron ordenados. {d6 n2}
- Inventamos señas | 60 | Se entienden mejor que muchos matrimonios. {n4} | Confundieron "salí" con "quedate". {d-4}
- Lo invito a comer todos los jueves | En dos meses no paraba de hablar. Ahora extrañás el silencio. {d4 c4 n1}
# defensa DEF
Tirás el fuera de juego y uno no sale.
- Le grito delante de todos | 35 | No falló más. {d2} | Se enojó y falló dos más. {c-3 d-3}
- Lo corrijo en el entretiempo | Funcionó todo el segundo tiempo. {d6}
- Me hago cargo yo de tirarlo | @pizarra 55 | La línea subió como un telón. {d8 n3} | Subieron tres de cuatro. {d-3}
# defensa DEF pj>15
Te piden marcar en zona en las pelotas paradas y no te gusta.
- Lo hago como me piden | Tres partidos sin recibir goles de arriba. {d7}
- Sigo a mi hombre igual | @quite 40 | Le ganaste siempre. {n2 h2} | Te lo marcaron en el video, delante de todos. {d-8}
- Propongo mezclar las dos cosas | 60 | El técnico lo llamó "tu invento". {d8 n2} | Nadie entendió a quién marcaba. {d-4 h-2}
# defensa DEF
Delantero chiquito y rapidísimo. Te está volviendo loco.
- Le doy un metro | Le sacaste la velocidad. {n4 d3}
- Lo raspo temprano | 50 | Se corrió a la otra banda. {d3 h3} | Amarilla al minuto seis y a sufrir. {c-4}
- Espero que se equivoque él | @quite 54 | Se la sacaste cuando la alargó. {n4 h6 d2} | No la alargó nunca. {c-3}
# defensa DEF pj>20
Rechazo en la línea con el arquero vencido.
- Con la cabeza | Te dejó mareado y feliz. {h9 f-2}
- Con el pecho | Dijeron que fue mano. No fue. {h7}
- Con una chilena | @cabezazo 40 | La foto está en todos los kioscos. {h15 n2} | La sacaste, pero caíste de cabeza. {h6 f-6}
# defensa DEF 24-41 pj>60
Te piden que seas el que ordena la última línea.
- Me hago cargo | La mejor defensa del campeonato. {n4 d8 c-1}
- Prefiero concentrarme en lo mío | Jugaste bien, solo. {n1}
- Lo armo con el arquero | Entre los dos gritan en estéreo. {n3 d6 c2}
# defensa DEF
Penal para ellos por un agarrón tuyo que nadie vio, salvo la cámara.
- Lo reconozco | El árbitro te ahorró la amarilla. {c2}
- Juro que no lo toqué | La repetición salió en pantalla gigante. {h-2 c-2}
- Le pido disculpas al que agarré | Se rió. Terminaron cambiando la camiseta. {c4 h2}
# defensa DEF
Un pase largo tuyo puede dejar solo al delantero.
- Lo tiro | @pase 45 | Cuarenta metros, al pie. Gol. {a1 h6 n2} | Se fue al lateral. {d-1}
- Juego corto | Pase número 80, sin errores. {d3}
- Salgo yo con la pelota hasta la mitad | @gambeta 45 | Un central llegando al área rival. La gente, de pie. {h11 n3 d2} | Te la sacaron y volviste corriendo. {f-3 d-4}
# defensa DEF pj>25
Te expulsaron por doble amarilla en una jugada tonta.
- Pido disculpas al plantel | Invitaste el asado. Cuenta saldada. {d4 c2 l3 p-1}
- Digo que fue injusto | Nadie te lo discutió. Nadie te creyó. {l3 d-4}
- Me quedo mirando el partido en el túnel | Ganaron. Abrazaste al utilero. {l3 c3 d1}
# defensa DEF
El lateral de tu lado sube y no vuelve.
- Le cubro la espalda siempre | Te agradeció con dos asistencias y un asado. {d5 f-3 n1}
- Le digo que vuelva | 65 | Se turnan. {d4 n1} | Dejó de subir y dejó de volver. {c-2}
- Subo yo por él | @sprint 50 | No se lo esperaba nadie. Centro y gol. {a1 h7 n1} | Quedó un agujero del tamaño de un micro. {d-5}
# defensa DEF pj>35
Cabeza vendada y cuatro puntos. ¿Seguís?
- Sigo | La venda quedó en el museo de tu casa. {h11 f-3}
- Salgo | Entró otro y cumplió. {f2}
- Cambio la venda en el entretiempo y vuelvo | @cabezazo 50 | Y la ganaste de arriba en el área. {h13 f-4 d4} | Se soltó de nuevo. Afuera. {h7 f-3}
# medio MED x2
Tenés pase corto seguro o uno filtrado entre tres.
- El filtrado | @pase 48 | Dejaste solo al nueve. {a1 h6 n2} | Interceptado. Corriste para atrás. {f-1 d-2}
- El corto | La pelota siguió siendo nuestra. {d4}
- La piso y espero que se abra otro | @pase 52 | Se abrió. Lo dejaste solo. {a1 h7 n3} | Se cerró todo. {d-2}
# medio MED
El rival te pone una marca personal que te sigue hasta el baño.
- Me lo llevo lejos y dejo el hueco | Un compañero entró solo por ahí. {d7 n2}
- Le gano igual | @gambeta 45 | Lo dejaste sentado tres veces. {h8 n2} | Tocaste la pelota nueve veces. {c-3}
- Le pregunto si quiere la camiseta ya | 55 | Se rió y te dejó un metro. {c5 n2} | No tiene sentido del humor. {c-2}
# medio MED
Hay que elegir: correr para atrás o quedarte para la contra.
- Vuelvo | Quite en el área propia. {d7 f-2}
- Me quedo | 40 | Contra perfecta. {a1 h4} | Faltaste justo donde hacías falta. {d-7}
- Le aviso a otro que cubra y voy | 60 | Se ordenaron solos. {a1 d5 n1} | No te escuchó. {d-4}
# medio MED pj>10
El técnico te pide que seas el que ordena todo.
- Agarro el equipo | 60 | Todo pasó por vos. {n5 d6} | Te quedó grande por ahora. {c-4}
- Voy de a poco | Creciste sin que se note. {n2}
- Lo divido con mi compañero del medio | Uno ordena y el otro corre. Después, cambian. {n3 d4 c2}
# medio MED
Te dejan pegarle de lejos toda la tarde.
- Le pego a la primera | @tiro 30 | Al ángulo, de treinta metros. {g1 h10} | Se la llevó una señora de la platea alta. {h1}
- Amago y toco | Se abrió la defensa. {n2 a1}
- Le pego yo, con calma | @tiro 44 | La clavaste. El arquero aplaudió. {g1 h11 n2} | Se abrió en el último metro. {h1}
# medio MED pj>20
Hacés un caño en la mitad de la cancha.
- Hago otro | @gambeta 45 | La tribuna se paró. {h10} | Te sacaron la pelota y una costilla. {f-3 d-4}
- Toco y sigo | El primero alcanzaba. {h5 d2}
- Un sombrero, mejor | @jueguitos 46 | La bajaste del otro lado. Delirio. {h13 n2} | Te quedó corto. {d-3}
# medio MED
Cuatro amarillas. Si te ponen la quinta te perdés el clásico.
- Juego sin meter la pierna | 70 | Llegaste limpio. {d2} | Te amonestaron por demorar un lateral. {l3 h-4}
- Juego como siempre | 50 | Ni una falta. {n2 d4} | Quinta, a los doce minutos. {l3 h-3}
- Fuerzo la amarilla hoy, así llego al clásico | 60 | Te perdés uno que no importa. {l3 d2 c2} | El tribunal te agregó otra fecha. {l6 h-4 d-3}
# medio MED
Tu compañero del medio se lesiona y entra un debutante.
- Le hablo todo el partido | Terminó siendo la figura. {d7 c3}
- Corro por los dos | Doce kilómetros. Te sacaste los botines con ayuda. {f-4 h5}
- Le doy la primera pelota fácil | Se soltó enseguida. Te buscó todo el partido. {d6 c4 a1}
# medio MED pj>30
El rival te regala la mitad de la cancha y espera atrás.
- Paciencia y toque | Al minuto 80 apareció el hueco. {d5 n2}
- Pelotazos al área | @pase 35 | Uno entró. {a1} | El técnico se tapó la cara. {d-5}
- Pruebo un remate para que salgan | @tiro 40 | Salieron a buscarla del fondo del arco. {g1 h7} | Salieron, pero a contragolpear. {d-3}
# medio MED
Te piden que patees los córners.
- Practico cien por semana | Tres goles salieron de ahí. {a2 n2}
- Los pateo y listo | 40 | Uno se metió solo, olímpico. {g1 h12} | No pasaron el primer palo. {h-3}
- Le pego yo y que vaya alguien alto | @pase 55 | Gol de cabeza del seis. {a1 d5 h3} | Al primer defensor. {h-2}
# medio MED pj>12
Falta táctica en la mitad: amarilla segura o dejarlos ir.
- La hago | El técnico te guiñó un ojo. {d5}
- Los corro limpio | 45 | Se la robaste a los treinta metros. {h6 n2} | No llegaste y fue gol. {d-4}
- Le saco la pelota sin falta | @quite 48 | Limpia. Hasta el rival te felicitó. {h8 n3 d3} | Falta igual, y amarilla. {l2 d-1}
# medio MED 22-41 pj>50
Tu socio de siempre en el medio se va a otro club.
- Armo sociedad con el nuevo | En cinco partidos parecían hermanos. {n2 d4}
- Lo extraño en cada pase | La buscabas donde él ya no estaba. {c-5}
- Lo llamo los lunes y armo una nueva con el que vino | Ahora tenés dos socios. {c5 n2 d2}
# medio MED
Pisás la pelota y el rival pasa de largo. Quedás solo, a 25 metros.
- Remato | @tiro 38 | Pegó en el palo y entró. {g1 h8} | Pegó en el palo y salió. {h2 c-1}
- Busco el pase | El nueve la empujó. {a1 d4}
- Encaro al que queda | @gambeta 46 | También pasó de largo. Gol. {g1 h12 n2} | Ese no se comió ninguna. {d-2}
# medio MED pj>40
Un técnico rival te dice en el túnel que sos el mejor de la liga.
- Le agradezco | Dormiste contento. {c6}
- Se lo cuento a mi representante | A la semana llamaron de tres clubes. {p20 c2}
- Le digo que me lleve | Se rió. Pero guardó tu número. {c4 p10}
# ataque DEL x2
Mano a mano con el arquero, y un compañero solo al lado.
- Defino yo | @tiro 55 | Golazo. {h6 g1 n1} | La tapó. Tu compañero todavía te la está pidiendo. {d-4 h-3}
- Se la doy | La empujó y te señaló a vos. {a1 d6 h2}
- Lo gambeteo al arquero | @gambeta 50 | Lo sentaste y entraste caminando. {g1 h12 n2} | Te achicó bien. {c-3 h-2}
# ataque DEL pj>10
Ocho partidos sin hacer goles.
- Me quedo pateando hasta que se apagan las luces | Volvió el gol, de rebote y con la rodilla. {g1 c5 n2}
- Digo que no me preocupa | 40 | De verdad no te preocupaba. {c3} | Te preocupaba. {c-7}
- Me cambio los botines, el número de medias y el asiento del micro | 45 | Gol a los seis minutos. Nadie toca nada. {g1 c7 h3} | No eran los botines. {c-3}
# ataque DEL
El técnico te pide presionar al central rival todo el partido.
- A morir | 60 | Le robaste una y fue gol. {g1 d8 f-3} | Llegaste sin piernas al área. {f-4 d3}
- Elijo cuándo | Le robaste dos salidas. {n2 d3}
- Lo persigo solo cuando recibe de espaldas | @quite 52 | Se la robaste y quedaste solo. {g1 d6 n2} | Aprendió a recibir de frente. {d-1}
# ataque DEL
Rebote en el área, de espaldas al arco.
- Chilena | 18 | Se paró hasta el árbitro. {g1 h18 n1} | Caíste mal, con mucho estilo. {f-3 h3}
- Giro y remate | @tiro 45 | Adentro. {g1 h4} | Al cuerpo del arquero. {c-1}
- La bajo para el que viene | Gol y abrazo. {a1 d3}
# ataque DEL
Te ponen de extremo y vos te sentís nueve, o al revés.
- Pruebo un mes | 60 | Ahora podés jugar en los dos lugares. {n4 d6} | Un mes largo. {c-3 d2}
- Le explico dónde le sirvo más | 45 | Te dio la razón con el equipo. {d5 n1} | Te dio la razón y te puso en el banco. {d-6}
- Juego donde haga falta | El técnico te puso primero en la lista. {d9 n1 c1}
# ataque DEL pj>20
Hacés un gol contra el club que te dejó libre de chico.
- Lo grito con todo | Doce años guardado. {g1 h6 c6}
- No lo festejo | Se dieron cuenta igual. {g1 h3 c3}
- Voy a saludar al que me dejó libre | Te dijo que se había equivocado. Ya estaba. {g1 c9 d2}
# ataque DEL
El defensor te agarra de la camiseta en cada córner.
- Le aviso al árbitro | 55 | Penal en la siguiente. {g1 h3} | "Juegue, juegue." {c-1}
- Lo agarro yo primero | 40 | Se desconcentró y cabeceaste solo. {g1} | Te cobraron a vos. {d-2}
- Lo canso cambiando de lugar | En el último córner no te encontró. Cabezazo y gol. {g1 n2 f-2}
# ataque DEL
Gambeteaste a dos y queda el tercero.
- Voy por el tercero | @gambeta 42 | Y por el arquero también. {g1 h12 n2} | Te la sacó el cuarto. {d-2}
- Centro atrás | Gol de los que se festejan entre dos. {a1 d3}
- Le pego antes de que llegue | @tiro 46 | Cruzado, al ras. Adentro. {g1 h9 n1} | La tapó el tercero. {c-1}
# ataque DEL pj>15
Tenés dos goles y hay penal. El encargado te mira.
- Me lo quedo: es el tercero | @tiro 70 | Pelota a tu casa. {g1 h8 c5} | Dos goles y un penal errado. Se habló de lo tercero. {h-3 c-4}
- Que lo patee él | Lo metió y te lo dedicó. {d5 h3}
- Se la doy al que hace mil que no convierte | 72 | Gol. Lloró. Vos también. {d8 h7 c5} | La tiró a la tribuna. Lo abrazaste. {d4 c2}
# ataque DEL
El arquero sale mal y queda el arco vacío desde treinta metros.
- Le pego de emboquillada | 48 | Entró picando. {g1 h9} | Entró en la tribuna. {h-2}
- Avanzo un poco más | @sprint 60 | Llegaste antes que todos. {g1 h3} | Llegó un defensor antes. {c-3}
- Amago y se la doy al que entra | @pase 60 | La empujó sin arquero. {a1 d4 h3} | Te leyeron el amague. {c-2}
# ataque DEL pj>25
Llega un delantero más caro que vos.
- Nos asociamos | Veintitantos goles entre los dos. {a2 d6 c3}
- A ver quién juega | 45 | Vos. {n3 d5} | Él. {d-7 c-3 l10}
- Le doy la bienvenida y le cuento cómo juega cada uno | En tres fechas se entendían sin mirarse. {d8 a2 c3}
# ataque DEL
El asistente te levantó el banderín cinco veces.
- Arranco medio paso después | A la sexta, gol. {g1 n2}
- Le discuto cada una | Amarilla y seis fuera de juego. {c-3}
- Estudio el ritmo de la línea | @pizarra 56 | Descubriste que salen todos con el grito del seis. {g1 n3} | Cambiaron el grito. {c-1}
# ataque DEL
Penal que te hacen y te duele de verdad.
- Lo pateo igual | @tiro 58 | Rengo y goleador. {g1 h9} | Lo pateaste como estabas: rengo. {c-3}
- Que lo patee otro | Lo miraste desde el piso, adentro. {d2}
- Lo pateo despacito, de otra forma | @tiro 54 | Picada y al medio. Silencio y locura. {g1 h13 c4} | El arquero no se movió. {h-6 c-5}
# ataque DEL pj>30
Un gol tuyo es candidato al mejor del año.
- Hago campaña | 50 | Ganaste. Hay un trofeo raro en tu living. {h8 p10} | Ganó un arquero, de chilena. {c1}
- Que hablen los videos | Salió segundo. Para tu viejo salió primero. {h5}
- Voto por el del arquero | Te llamó para agradecerte. Son amigos. {c5 h4}
# ataque DEL 29-41
Ya no ganás en velocidad.
- Aprendo a jugar de espaldas | Te alargó la carrera. {n4}
- Pido que me la tiren larga igual | 30 | Una sí. {g1} | Las otras cuarenta, no. {n-2 d-3}
- Empiezo a jugar diez metros más atrás | @pase 58 | Ahora los goles los hacen los otros, con pases tuyos. {n4 a2 d3} | Extrañabas el área. {c-3 n1}
# afuera I 18-33
El primer mes no entendés nada de lo que dice el técnico.
- Clases todos los días | A los tres meses ya discutías en su idioma. {c6 d6}
- Me manejo por señas | 40 | El fútbol se entiende igual. {n2} | Te gritó "derecha" y fuiste a la izquierda. {d-6}
- Me pego a un compañero que traduce | Traduce lo que quiere, pero sirve. {c4 d4}
# afuera EUR
Hace doce grados bajo cero y hay entrenamiento.
- Tres camisetas y a correr | Te sangró la nariz y no dijiste nada. {f4 d4}
- Pregunto si es en serio | Era en serio. {d-1 c1}
- Corro el doble para entrar en calor | 65 | Fuiste el único que no temblaba. {f5 d6} | El aire helado te cerró el pecho. {f-4 l4}
# afuera EUR
En el vestuario te piden un asado argentino.
- Lo hago en el balcón | Vinieron los bomberos y se quedaron a comer. {c8 d5}
- Compro empanadas congeladas | Mejor no hablar del tema. {c-1}
- Les enseño a tomar mate | El central lo revolvió. Casi te volvés. {c7 d3}
# afuera EUR
Encontrás mate en un negocio a treinta kilómetros.
- Compro diez kilos | Convertiste a medio plantel. {c7 d2}
- Me hago del café | Sos otro. No sabés si mejor. {c-2 f1}
- Le pregunto al dueño de dónde es | De Remedios de Escalada. Lloraron los dos entre las góndolas. {c10 h3}
# afuera X
Te comparan todo el tiempo con el argentino que jugó antes en tu lugar.
- Lo llamo | Te contó dónde comer y a quién no hacerle caso. {c6 n1}
- Juego a mi manera | 55 | Ahora comparan a los otros con vos. {h8 n3} | La comparación siguió. {c-4}
- Uso su mismo número | 45 | Ahora la camiseta es tuya. {h9 n2 c3} | Pesaba más de lo que parecía. {c-5}
# afuera EUR
Lanús sale campeón y estás del otro lado del mundo.
- Me desvelo para verlo | Gritaste solo a las cinco de la mañana. Se quejó el edificio entero. {c6 f-1}
- Miro el resumen | No es lo mismo. {c-2}
- Armo una juntada con los que están por ahí | Eran once en un departamento. Once, justo. {c9 h4}
# afuera F pj>60
El hincha local te pide que beses el escudo.
- Señalo el corazón y sonrío | Quedaste bien con todos. {h3 c2}
- Lo beso | 40 | Se volvieron locos. {h6} | En Lanús también lo vieron. {h-4 c-2}
- Digo que mi escudo es uno, pero que los respeto | 60 | Te aplaudieron la sinceridad. {h5 c3} | Silbidos. Algunos, con razón. {d-4 h3}
# afuera X
Te ofrecen la ciudadanía.
- La saco | Tardó dos años y once formularios. {p30 c1}
- Más adelante | La fila era larga. {c1}
- La saco y hago el asado de festejo | El juez que te la dio repitió entraña. {p30 c5}
# afuera X 19-33
Te sentís solo. Los domingos a la tarde son lo peor.
- Llamo a casa todos los días | Tu vieja ya te cuenta los capítulos de la novela. {c6}
- Armo un equipo de truco con otros argentinos | Son ocho, y uno es uruguayo. {c9}
- Me la banco | 35 | Te hiciste más duro. {c2 n2} | Te pesó en la cancha. {c-8 n-1}
# afuera X
Un compañero te dice algo feo por ser de otro país.
- Lo hablo con el capitán | Pidió disculpas delante de todos. {c5 d3}
- Lo arreglo en la práctica, con la pelota | Le ganaste todas. {n2 h2 c2}
- Lo denuncio en público | 60 | El club lo sancionó y la liga cambió el protocolo. {h9 c5} | Te pidieron que bajaras el tono. No lo bajaste. {c2 d-4 h5}
# afuera EUR
Te hacen jugar en una cancha sintética helada.
- Me cuido | 65 | Saliste entero. {f2} | Igual se resintió la rodilla. {f-4 l6}
- A fondo | 50 | Fuiste la figura. {h7 n2} | Esguince. {l14 f-4}
- Pido botines especiales | Parecen de tenis. Funcionaron. {f2 n1 d2}
# afuera X
La prensa local te apoda "El Granate".
- Me lo tatúo | En Lanús hicieron una bandera con la foto. {h9 c2}
- Digo que me gusta | Ahora está en tu camiseta de entrenamiento. {h5}
- Le pido que lo escriban con G mayúscula | Corrigieron hasta el cartel del estadio. {h7 c4}
# afuera F 28-41
Un amigo del club te cuenta que en Lanús preguntan por vos.
- Le digo que ya voy a volver | Se lo contó a uno. Lo supo toda la ciudad. {h7}
- Le digo que estoy bien acá | Era verdad a medias. {c-2}
- Le mando una camiseta para el buffet | Está colgada arriba de la cafetera. {h5 c3}
# vestuario pj>18
Te piden que hagas de árbitro en el picado del cuerpo técnico.
- Cobro todo contra el técnico | 60 | Se rió. Eso creés. {c4} | No se rió. {d-5}
- Juego limpio | Nadie protestó. Raro. {d3}
- Dejo que el asistente use una pantalla de cartón | Revisó cuatro jugadas. Las cuatro mal. {c5 d2}
# entrena CAM
Te proponen aprender a pegarle con la otra pierna.
- Media hora por día | A fin de año el rival ya no sabe para dónde marcarte. {n5}
- Con esta me alcanza | Te alcanzó. Casi siempre. {c1}
- Le juego al nueve a ver quién mejora más | @jueguitos 55 | Le ganaste. Ahora pateás con las dos. {n6 c3} | Te ganó por uno. Igual mejoraste. {n3}
# vestuario pj>25
Un compañero nuevo no se integra.
- Lo invito a casa | Cocina bárbaro. {c4 d3}
- Ya se va a soltar | Se soltó en agosto. {c0}
- Le armo un grupo con los del barrio | Ahora juega al truco mejor que todos. {c4 d3 h2}
# entrena L
Sacan el césped y entrenan dos meses en otra cancha.
- Me organizo para ir con tres compañeros | El auto se volvió el mejor vestuario. {c5}
- Voy solo y llego antes | Ganaste una hora de gimnasio. {f4}
- Voy en bici | Llegabas entrado en calor. Un día te siguieron veinte chicos. {f5 h3}
# entrena 17-20
Te citan a la selección juvenil y el club tiene un partido importante. Es la misma fecha.
- La selección | 60 | Volviste con otra cabeza. {n4 c4 d-2} | No jugaste ni un minuto. {c-3 d-3}
- Me quedo con el club | El técnico no se lo olvidó. {d8}
- Hablo con los dos técnicos | 50 | Fuiste y volviste el mismo día. Jugaste los dos. {n4 d5 f-3} | Quedaste mal con los dos. {d-5}
# casa 20-38
Un documental te deja pensando y querés hacerte vegetariano.
- Lo intento con la nutricionista | Bajó la inflamación y subió la risa del asador. {f6}
- Lo intento solo | 35 | Ordenaste la comida como nunca. {f4} | Te mareaste en la entrada en calor. {f-5}
- Un día por semana y listo | El asador te hizo un choripán de berenjena. {f4 c2}
# vestuario CAM
Hay que elegir la música del vestuario.
- Cumbia | Hasta el médico movió la cabeza. {c4 d1}
- Rock nacional | Los más grandes te adoptaron. {c4}
- Lo que diga el arquero | Error. Pero unió al grupo en su contra. {c3}
# viaje
Vuelo demorado nueve horas y partido al otro día.
- Duermo en el piso del aeropuerto | Hay una foto. Es póster. {h4 f-3}
- Organizo un campeonato de tejo con monedas | Ganó el preparador físico. {c6}
- Pido que nos pongan un micro | Dieciséis horas. Cantaron las últimas tres. {c5 d3 f-2}
# viaje pj>10
Partido de copa en un país donde no conocés a nadie. Hay cuatrocientos hinchas nuestros.
- Me acerco a saludarlos antes | Uno viajó 50 horas en micro. {h9 c4}
- Los saludo al final | Con el resultado puesto, fue una fiesta. {h6}
- Les consigo lugar en el hotel para bañarse | Cuatrocientas duchas. El gerente te odia. {h12 c5 p-4}
# viaje
Se perdieron las valijas y no están los botines.
- Pido prestados, un número más grandes | 50 | Metiste un pase de cuarenta metros. {c3 h3} | Ampollas en los dos talones. {f-3}
- Compro unos a último momento | Eran de otro color. Quedaron para siempre. {p-1 c3}
- Juego en zapatillas el calentamiento | El auxiliar encontró unos justos diez minutos antes. {c4 d2}
# entrena pj>30
Un rayo cae cerca y suspenden la práctica.
- Mates en el gimnasio | Se contaron cosas que no se habían contado. {c5 d2}
- Me voy a casa | Por fin arreglaste la canilla. {c2}
- Propongo un campeonato de metegol | @atajar 58 | Te quedaste con la copa de plástico. {c6 d3} | Te ganó el médico. {c3}
# prensa pj>20 L
Te preguntan si el equipo pelea el campeonato.
- Sí, vamos por todo | 40 | Se la creyeron todos. {h6 c3 t3} | Perdimos los tres siguientes. {h-5}
- Partido a partido | Título de siempre, cero problemas. {d2}
- Digo que eso se contesta en la cancha | @cabezazo 55 | Y lo contestaste en la cancha. {h8 g1 c3} | La cancha contestó otra cosa. {h-4}
# hinchada pj>35 L
Se inundó un barrio cerca del estadio.
- Cargo bolsas de arena con los vecinos | Nadie te pidió una foto. Todos te dieron la mano. {h9 c6 f-1}
- Junto donaciones con el plantel | Tres camiones llenos. {h8 c4 p-5}
- Pongo mi casa para dos familias | Se quedaron tres semanas. Siguen comiendo juntos los domingos. {h11 c10 p-4}
# familia 24-41
Te preguntan en la escuela de tu hijo de qué trabajás.
- Les hago una clase de educación física | Terminaste atajando con las rodillas verdes. {c7 h2}
- Les cuento cómo se entrena | Uno preguntó cuánto ganás. Era la maestra. {c5}
- Les digo que me hagan una pregunta cada uno | Cuarenta minutos. La mejor: si a los jugadores los retan. {c6 h3}
# casa 18-41
Te olvidaste el aniversario.
- Flores y la verdad | La verdad pesó más que las flores. {c4 p-1}
- Digo que era sorpresa y organizo algo en una hora | 45 | Fue el mejor aniversario. {c7} | No te creyó nadie. {c-4}
- Le pido ayuda a mi suegra | Te salvó. Le debés un favor, y lo sabe. {c5}
# noche 18-26 L
Un compañero te propone ir a comer a las dos de la mañana.
- Voy | 50 | Hamburguesa, risas y a dormir. {c4 f-1} | Te cruzaste con el ayudante de campo. {d-8}
- Duermo | Soñaste con la hamburguesa. {f3}
- Cocino algo en la pensión | Vinieron seis más. Fideos para ocho, comieron nueve. {c5 d2}
# entrena CAM 19-33
Te dicen que con tres kilos más de músculo ganás todos los duelos.
- Los gano en el gimnasio | @equilibrio 60 | Ya no te mueve nadie. {n4 f3} | Quedaste pesado. {n-2 f-2}
- Prefiero seguir liviano | Cada uno conoce su cuerpo. {f2 c1}
- Un kilo y medio y vemos | Más fuerte y todavía rápido. {n3 f2}
# vestuario pj>45
El club atrasa dos meses los sueldos de los empleados.
- El plantel pone la diferencia | No lo contaron. Se supo igual. {h10 c5 p-20}
- Le pido una reunión a la dirigencia | 55 | Pagaron en una semana. {h5 d1} | Se estiró un mes más. {c-3}
- Dono un mes de mi sueldo sin decir nada | Se enteró uno. Te lo agradecen en voz baja. {c9 p-30 h3}
# cancha pj>20
El partido se suspende a los 60 minutos y siguen al otro día.
- Me quedo con la ropa puesta | Dormiste con las canilleras. Ganaron. {c3 h4}
- Baño caliente y a descansar | Los treinta minutos más frescos de tu vida. {f3 d2}
- Repaso la pelota parada toda la noche | @pizarra 58 | A los dos minutos, gol de jugada preparada. {d9 h5 a1} | Te dormiste en el banco a los ochenta. {f-3 d2}
# clasico pj>30 L
Tu suegro es de Banfield.
- Le regalo una camiseta de Lanús | La usa para lavar el auto. Pero la usa. {c4 h5}
- Este domingo no se habla de fútbol | Duró once minutos. {c3}
- Lo invito a la platea de Lanús | Gritó un gol. Lo niega. {h8 c5}
# clasico pj>30 L
En la previa del clásico te mandan un mensaje provocándote.
- No contesto | Contestaste en la cancha. {h6 n1}
- Lo pego en el vestuario | 65 | Salieron con otra cara. {d5 h5} | Se pasaron de revoluciones. {l3 c-2}
- Le contesto con una foto de la tabla | 60 | Elegante. Lo compartió medio barrio. {h8 c2} | La tabla cambió el domingo. {h-5}
# cancha CAM pj>18
El técnico te pide hacer tiempo y no te gusta.
- Me ato los cordones cuatro veces | Ganamos por uno. {d6 h1}
- Sigo jugando | 45 | Hicimos el segundo. {h6} | Nos empataron. {d-8}
- La llevo al banderín | @equilibrio 58 | Cinco minutos contra el poste. Te patearon tres. {d8 h5 f-1} | Se te fue afuera en la primera. {d-3}
# cancha CAM pj>22
Lateral en ataque y saque largo. Nadie quiere hacerlo.
- Aprendo a sacarlo como un córner | De ahí salió un gol. {a1 n1 d3}
- Que lo saque el lateral | Para eso está. {c0}
- Lo saco al pie y me la devuelven | @pase 56 | Pared y centro al segundo palo. Gol. {a1 d3 n1} | Te encerraron contra la raya. {d-1}
# seleccion n>80 pj>50 19-33
Llamado de un número raro: te convocan a la Selección.
- Le aviso primero a mi vieja | Gritó tanto que se cortó la llamada. {c12 h6 n1 sel3}
- Lo confirmo dos veces por las dudas | Era verdad. {c8 h6 n1 sel3}
- Cuelgo: pensé que era una broma | Volvieron a llamar. Se reían los dos. {c9 h7 n1 sel3}
# seleccion n>82 pj>70 20-34
Te convocan, pero llegás con una molestia.
- Voy igual | 45 | Jugaste veinte minutos que valen una vida. {c10 h6 f-3} | Te rompiste en el calentamiento. {l25 f-6 c-5}
- Me recupero en el club | Te volvieron a llamar en la siguiente. {f5 d6}
- Les cuento la verdad y que decidan ellos | 60 | Te esperaron tres días. Entraste en el segundo partido. {c9 h6 sel2 f-1} | Llamaron a otro. Te prometieron la próxima. {c-1 d4 f2}
# defensa LAT x2
El extremo rival es una flecha y el técnico te pide que subas igual.
- Subo y que se preocupe él | @sprint 52 | Terminó marcándote él a vos. {h8 n3 d4} | Te ganó la espalda tres veces. {d-5 c-2}
- Elijo dos momentos para subir | En el segundo salió el centro del gol. {a1 d5 n1} // Una buena y una regular. El técnico conforme. {d4 n1}
- Me quedo y lo espero | @quite 56 | No pasó ni una vez. {n3 d6 h4} | Una sola, pero fue gol. {h-4 c-2}
# defensa LAT
Llegás al fondo con la pelota y hay tres compañeros en el área.
- Centro al segundo palo | @pase 54 | Cabezazo y gol. Te señalaron a vos. {a1 h7 n2} | Se fue por arriba de todos. {h-2}
- Engancho y le pego | @tiro 40 | Nadie esperaba que un lateral hiciera eso. {g1 h12 n2} | A la tribuna. Te la devolvieron. {h-3}
- Centro atrás, rasante | 58 | El cinco llegó como un tren. {a1 d5 h3} | La cortó un defensor. {d-1}
# defensa LAT pj>15
Hay un saque de lateral largo por semana y cada vez los tirás más lejos.
- Lo entreno como si fuera un córner | Ya llegan al punto penal. {a1 n3 d4} // Te duele el hombro, pero asusta. {a1 n2 f-1}
- Lo uso solo de sorpresa | 55 | La defensa miraba para otro lado. {a1 h4} | Saque mal hecho. {d-2 h-2}
- Se lo paso al del otro lado | Cada uno a lo suyo. {d1 c1}
# defensa LAT 20-41
Te piden jugar de lateral por la otra banda durante un mes.
- Acepto | @equilibrio 58 | A la tercera semana parecía tu lugar. {n5 d8} | Te costó hasta pararte. {c-4 d1}
- Pido una semana para prepararme | Viste veinte horas de video. Zafaste bien. {n3 d4}
- Le digo que ahí no rindo | 40 | Lo entendió y buscó a otro. {d2 c2} | Buscó a otro para los dos lados. {d-8 l8}
# defensa CEN
Pelotazo cruzado y vas a pelear arriba con un nueve que te saca una cabeza.
- Salto antes que él | @cabezazo 54 | Ganaste esa y las siete siguientes. {n4 h7 d3} | Te pasó por arriba. Literalmente. {c-3 d-2}
- Lo incomodo con el cuerpo | 60 | Cabeceó mal, desviado. {n2 d4} | Cobraron falta al borde del área. {d-3}
- Espero el rebote | Estabas justo donde cayó. {n2 c2} // Cayó en otro lado. Alguien te salvó. {c-1}
# defensa CEN x2
Salen de contra dos contra uno. El uno sos vos.
- Le salgo al de la pelota | @quite 48 | Se la sacaste y arrancó la contra nuestra. {n4 h9 a1} | Tocó al costado y gol. {h-3 c-2}
- Retrocedo y los demoro | 62 | Dudaron tanto que volvieron todos. {d7 n3 h3} | Remate desde afuera y adentro. {c-2 d-1}
- Le adivino el pase | 42 | Cortaste y se paró el estadio. {h10 n3} | Pasaste de largo. {h-4 d-3}
# defensa CEN pj>20
Te ofrecen ser el que patea los tiros libres lejanos.
- Agarro carrera desde la mitad | @tiro 36 | Un misil. El arquero todavía pregunta. {g1 h14 n2} | La barrera se corrió. La tribuna también. {h1}
- Practico un mes antes de decir que sí | Cuando dijiste que sí, ya la ponías donde querías. {g1 n3 d3}
- Prefiero no dejar el fondo solo | El arquero te lo agradeció con un chocolate. {d4 c2}
# defensa CEN 27-41
Te ponen al lado a un central de 18 años que tiembla.
- Lo guío toda la tarde | @pizarra 62 | Se movieron juntos como dos viejos. {d9 h4 c4 n2} | Se pisaron dos veces. {d-2 c2}
- Le cuento cómo fue mi debut | Se rió. Dejó de temblar. {d5 c5}
- Lo dejo jugar tranquilo | 55 | No te necesitaba. Es buenísimo. {d3} | Te necesitaba. {d-5 h-2}
# medio VC
El diez rival juega suelto y nadie lo agarra.
- Me le pego todo el partido | @quite 54 | Tocó cuatro pelotas. Tres para atrás. {d9 n3 h4} | Te llevó a pasear. {c-3 d-2}
- Lo repartimos entre dos | No lució nadie, tampoco él. {d6 n1}
- Le corto el pase antes de que le llegue | @pizarra 55 | Jugaste un segundo adelantado. {n5 h6} | Llegaste tarde a casi todas. {d-3 f-2}
# medio VC pj>12
Te dicen que corrés mucho, pero que el que corre mucho llega tarde.
- Miro mis partidos sin sonido | Encontraste cuatro carreras que no hacían falta. {n5 f2}
- Corro todavía más | 40 | Doce kilómetros y medio. Nadie volvió a decir nada. {d6 h6 f-5} | Llegaste muerto a diciembre. {f-9 l8}
- Le pregunto al cinco retirado del club | Te explicó todo con seis porotos arriba de la mesa. {n4 c4}
# medio VC x2
Pelota dividida en la mitad. Los dos llegan al mismo tiempo.
- Voy con todo | @quite 54 | La ganaste y te quedaste con la pelota y la cancha. {h8 n2 d3} | Planchazo sin querer. Roja. {l6 d-5}
- Pongo el cuerpo y espero | 62 | Falta a favor. Viejo truco. {d4 c2} | Siguió de largo con la pelota. {d-2}
- Amago que voy y la anticipo después | @pase 50 | Robo y pase de primera. Gol. {a1 h7 n3} | Se dio cuenta. {d-2}
# medio VI x2
Ves el hueco en el área antes que nadie.
- Piso el área | @tiro 44 | Llegaste solo y definiste como un nueve. {g1 h7 n2} | Tapó el arquero. Buena idea igual. {d2}
- Señalo el hueco para otro | El nueve te entendió con una mirada. {a1 d5} // No te vio nadie. Ni la jugada. {c-1}
- Arrastro la marca | Le dejaste la cancha abierta al ocho. {d6 n2}
# medio VI
El entretiempo es un velorio: perdemos 2 a 0 y jugás de ocho.
- Pido más la pelota | @pase 50 | Dos pases tuyos y 2 a 2. {a2 h11 n3} | Dos pérdidas tuyas y 3 a 0. {h-5 c-4}
- Propongo cambiar el dibujo | @pizarra 50 | El técnico te hizo caso y funcionó. {d10 n2 h3} | Te hizo caso y no funcionó. {d-6}
- Corro por el que no puede más | Se empató sobre la hora. {d6 f-4 h5} // No alcanzó, pero te aplaudieron. {h4 f-3}
# medio ENG x2
Te esperan entre dos líneas. Recibís de espaldas.
- Giro de primera | @gambeta 48 | Dejaste a dos mirándose. {h9 n3 a1} | Te la robaron y salió la contra. {d-5}
- De taco para el que pasa | @pase 46 | Golazo de otro, aplauso para vos. {a1 h10 n1} | Taco a nadie. {d-4 h-2}
- La devuelvo y me muevo | La tercera vez te dejaron solo. {n3 d5}
# medio ENG pj>10
Tiro libre a 22 metros, apenas a la derecha. Es tu pelota.
- Por arriba de la barrera | @tiro 44 | Bajó justo. El arquero se quedó mirando. {g1 h13 n2} | Travesaño. Sigue temblando. {h3 c-1}
- Fuerte y abajo | 34 | Saltaron todos y pasó por abajo. {g1 h12} | Le pegaste a los seis de la barrera. {c-1}
- Centro cerrado | 56 | Alguien la peinó y fue gol. {a1 d4 h4} | La agarró el arquero con una mano. {d-1}
# medio ENG 20-41
El técnico quiere que vos también marques.
- Marco como un cinco | @quite 50 | Recuperaste ocho. Te aplaudió el preparador físico. {d10 h4 f-3} | Se notó que no es lo tuyo. {f-4 d1}
- Le propongo correr menos y pensar más | 42 | Te puso de enganche clásico. Una rareza hermosa. {d5 h7 n2} | Te puso de suplente clásico. {d-9}
- Aprendo a tapar los pases | Sin correr de más, molestás el doble. {n4 d6}
# ataque EXT x2
Uno contra uno en la banda, con toda la cancha por delante.
- Lo encaro | @gambeta 52 | Lo pasaste por afuera, por adentro y por arriba. {h9 n3 a1} | Te la sacó y saludó a la tribuna. {h-2 c-2}
- Le tiro la pelota larga y corro | @sprint 54 | Le sacaste cinco metros en veinte. {a1 h7 n2} | Él también corre. {f-3 d-1}
- Freno y busco al lateral que pasa | Salió de manual. {d6 a1} // Lo agarraron en fuera de juego. {d2}
# ataque EXT
Te cae al pie menos hábil, dentro del área.
- Le pego igual | @tiro 40 | Mordida, fea y adentro. {g1 h8 c3} | Mordida, fea y afuera. {c-1}
- Me la acomodo | @equilibrio 50 | Un toque más y al ángulo. {g1 h10 n2} | Un toque más y se te fue. {d-3}
- Centro fuerte al medio | 52 | Alguien la empujó. {a1 d3} | Se la regalaste al arquero. {d-2}
# ataque EXT pj>15
El lateral rival ya te pegó tres veces y el árbitro mira el pasto.
- Lo encaro otra vez | @gambeta 50 | A la cuarta lo echaron. {h10 d5 n1} | A la cuarta te dejó rengo. {f-6 l8}
- Cambio de banda | El otro lateral dormía. Dos centros, un gol. {a1 d5}
- Le hablo al cuarto árbitro | 50 | Le avisó. Amarilla en la siguiente. {d3 c2} | Te amonestaron a vos. {l2 c-3}
# ataque DC x2
Centro pasado. Le ganaste la posición al seis.
- Cabezazo al piso | @cabezazo 56 | Como dicen los libros: picó y entró. {g1 h8 n2} | Se fue rozando el palo. {c-1}
- La bajo de pecho y remato | @tiro 44 | Golazo en cámara lenta. {g1 h11 n2} | Te taparon a tiempo. {d-1}
- La bajo para el que llega | Dejaste solo al diez. {a1 d5} // El diez la tiró al río. {d3}
# ataque DC pj>10
Ganamos uno a cero y quedaste solo arriba contra tres.
- Aguanto todas de espaldas | @equilibrio 56 | Diez minutos de alivio en cada pelota. {d9 h5 n2} | Te voltearon y no cobraron nada. {f-4}
- Voy a presionar a los tres | @sprint 48 | Uno se equivocó. Dos a cero. {g1 h8 f-3} | Corriste atrás de los tres y no llegaste a ninguno. {f-5 d2}
- Bajo a defender | Despejaste dos de cabeza. {d7 f-2}
# ataque DC
El arquero rival salió de gira y quedó a mitad de camino.
- Se la pico | @tiro 46 | Subió, subió y bajó adentro. {g1 h12 c4} | Se la picaste a las manos. {h-4}
- Lo gambeteo | @gambeta 50 | Arco vacío y caminata. {g1 h10 n2} | Te achicó bien. {c-2}
- Espero y toco al costado | Gol de otro, con firma tuya. {a1 d6}
# ataque DC 24-41 pj>40
Sos el goleador del torneo y faltan tres fechas.
- Lo digo en voz alta: lo quiero ganar | @tiro 50 | Tres goles en tres partidos. Goleador. {g3 h14 c6} | Se te cerró el arco justo ahora. {c-7 h-2}
- Juego para el equipo | 50 | Los goles vinieron solos. {g2 d7 h7} | Lo ganó otro por uno. El equipo terminó mejor. {d8 h3}
- No leo nada hasta que termine | Llegaste tranquilo. Metiste uno. {g1 c6}
# arquero ARQ x2
Remate al ángulo, tapado por dos defensores.
- Vuelo con la mano de arriba | @atajar 48 | La foto va a estar en tu casa para siempre. {h12 n3} | La tocaste, pero entró. {c-1}
- Doy un paso atrás para verla | 46 | Ese segundo te alcanzó. {n4 h6} | Ese segundo te faltó. {h-3}
- Achico con el cuerpo | 42 | Te pegó en la cara. Sirve igual. {h7 f-2} | Te pasó por abajo del brazo. {h-4 c-2}
# arquero ARQ x2
Penal en contra a los cinco minutos.
- Me guío por la cadera | @atajar 46 | ¡Atajado! Y el rebote también. {h14 n3 c5} | Te engañó el cuerpo entero. {c-1}
- Me muevo mucho en la línea | 40 | La tiró a la platea. {h9 c3} | Ni te miró. Gol. {c-1}
- Lo hago esperar: me ato los cordones | 44 | Se puso nervioso y pateó al medio. Ahí estabas. {h12 n2} | Amarilla y gol. {c-3 h1}
# arquero ARQ pj>10
Tres rivales te presionan y tu central pide la pelota.
- Se la doy al pie | @pase 58 | Salieron por abajo y terminó en gol. {a1 n4 d7} | Corta. Tragaste saliva cinco minutos. {c-3 d-3}
- La tiro larga para el nueve | 52 | Peinada, pique y gol. Asistencia del arquero. {a1 h9 n2} | Se la llevó el viento. {d-1}
- Los amago | @gambeta 44 | Pasaste a uno. La tribuna envejeció diez años. {h12 c4} | No pasaste a ninguno. {h-9 d-7}
# arquero ARQ 20-41
El suplente ataja mejor que nunca y todos lo ven.
- Entreno el doble | @atajar 56 | Le respondiste en la cancha. {n5 d9} | Te quedaste sin manos para el domingo. {f-4 d-3}
- Lo aliento | El vestuario tomó nota. {d5 c5 h3}
- Pido una definición | 50 | "Sos vos". Dos palabras. {d8 c4} | "Es él". También dos palabras. {d-10 l12}
# arquero ARQ pj>30
Sale un video con todos tus errores. Dura once minutos.
- Lo miro entero, dos veces | Cinco eran el mismo error. Lo corregiste. {n6 c-2}
- Subo otro con las atajadas | 60 | El tuyo duraba catorce. {h8 c4} | Comentario más votado: "y los otros once". {h-3 c-3}
- Se lo mando al preparador | "Esto ya lo trabajamos", dijo. Era cierto. {n3 c3}
# entrena x2
Práctica de la mañana. El técnico arma un circuito contra reloj.
- Quiero el mejor tiempo | @sprint 58 | Récord del plantel. Lo anotaron con fibrón. {f6 d5 n1} | Segundo. Del capitán. {f3 d2}
- Lo hago prolijo | El preparador físico te puso de ejemplo. {f4 d2}
- Me guardo para el domingo | 55 | El domingo volaste. {f2 h4} | El técnico se dio cuenta. {d-5}
# entrena x2
Pizarrón. El técnico explica una jugada nueva una sola vez.
- La memorizo | @pizarra 62 | La repetiste sin mirar. Ahora la dirigís vos. {d9 n4} | Fuiste para el lado que no era. {d-2 c-1}
- Le saco una foto | Tenés cuarenta fotos iguales en el teléfono. {n1 d1}
- Le pido que la repita | 65 | Nadie la había entendido. Te lo agradecieron todos. {d5 c3} | "¿Alguien más no escuchó?" {d-4}
# entrena x2
Terminó la práctica y queda una red de pelotas.
- Me quedo haciendo jueguitos | @jueguitos 60 | Cien sin que se caiga. Mejoró tu control. {n4 c3} | Se te cayó en la quince. Otro día. {n1}
- Me quedo pateando | El canchero te prestó las llaves. {n3 f-1} // Rompiste un vidrio. Lo pagaste con gusto. {n3 p-1 c1}
- Me voy a descansar | Mañana también hay práctica. {f4}
# entrena 17-24
El técnico te da a elegir en qué trabajar este mes.
- La técnica | @equilibrio 60 | Control, perfil, pase. Otro jugador. {n6} | Te costó, pero algo quedó. {n2}
- La potencia | Sumaste dos kilos donde había que sumarlos. {f8 n1}
- La cabeza | El psicólogo te enseñó a respirar. Parece poco. {c9 n1}
- Lo que él diga | "Así me gusta". {d8 n1}
# entrena 22-32
Un entrenador personal te ofrece un plan para el receso.
- Lo contrato | 65 | Volviste hecho una máquina. {f8 n4 p-12} | Te rompió a vos también. {f-4 p-12 l6}
- Entreno con mis amigos del barrio | Fútbol, cerro y asado. Cumplió. {f4 c6}
- Descanso de verdad | Volviste con dos kilos y cero estrés. {c8 f-2}
# entrena pj>40
El técnico te deja elegir con quién entrenar.
- Con el mejor | @gambeta 50 | Te ganó casi siempre. Casi. {n6 c2} | Te ganó siempre. {n2 c-3}
- Con el más joven | Salió del entrenamiento diciendo tu nombre. {d5 h3 c3 n1}
- Con el que nadie elige | Tenía más fútbol que todos. {n3 c5 d3}
# vestuario 17-24
Los más grandes te esconden la ropa antes de una nota en la tele.
- Salgo en toalla | La nota más vista del mes. {h8 c5}
- Uso la del utilero | Te quedaba perfecta. Le quedó a él tu buzo. {c4 d2}
- Les escondo la de ellos | 50 | Guerra declarada. El mejor mes del año. {c7 d3} | Una camisa era cara. {p-3 c-2}
# vestuario pj>25 x2
El equipo pierde uno a cero al descanso y nadie dice nada.
- Golpeo la mesa | 50 | Despertaste a todos. Ganaron. {d7 h5 c3} | Rompiste la mesa. Perdieron. {d-3 p-2}
- Hablo bajito, de a uno | Salieron distintos. {d6 c3} // Salieron igual, pero te lo agradecieron. {d3 c1}
- Cuento el peor chiste que sé | 55 | Se rieron y entraron sueltos. {c6 h3} | Silencio más largo todavía. {c-4}
# vestuario pj>60
Dos grupos en el plantel: los que toman mate y los que juegan a la consola.
- Mate dulce para todos | 40 | Milagro: se mezclaron. {d7 c5} | Ahora hay tres grupos. {c-2}
- Torneo mixto de fútbol-tenis | @jueguitos 58 | Ganó una pareja imposible. {d8 c6} | Terminaron discutiendo un pique. {d-1 c2}
- No me meto | Cada uno es feliz como es. {c2}
# vestuario pj>80 L
Un juvenil quiere largar el fútbol.
- Lo llevo a comer a mi casa | Siguió. Años después te dedicó un gol. {h6 c8 d3}
- Lo escucho, sin aconsejarlo | Decidió estudiar. Te invitó a la colación. {c8}
- Le cuento mis malas | 65 | Se dio otra oportunidad. {c5 d4} | Se asustó más. {c-3}
# vestuario pj>50
Cambian al utilero de toda la vida por una empresa.
- Junto firmas del plantel | 65 | Se quedó. Te guarda los botines mejor que nunca. {h8 c7} | Se fue igual, con una fiesta enorme. {c4 d-2}
- Hablo con el presidente a solas | 50 | Le buscaron otro lugar en el club. {c5 d2} | Te dijo que de eso se ocupaba él. {d-4}
- Le hago un regalo y nada más | Te abrazó diez segundos. {c3}
# clasico pj>15 L x2
Clásico con Banfield. Empatan y queda la última.
- La pido yo | @tiro 46 | ¡Gol en el clásico! No dormiste en dos días. {g1 h20 c6 n2} | Se fue por nada. Te aplaudieron igual. {h2 c-4}
- Busco al que está mejor ubicado | @pase 54 | Gol de él, locura de todos. {a1 h14 d6} | La cortaron. {h-2}
- Aseguro el punto | 65 | Empate. Nadie contento, nadie triste. {d4} | Te lo silbaron hasta el martes. {h-6}
# clasico pj>40 L
Ganaste el clásico y te piden el micrófono en el centro de la cancha.
- Canto | La tribuna hizo el resto. {h13 c4}
- Agradezco y me acuerdo de mi abuelo | Se hizo un silencio hermoso. {h11 c7}
- Cargo al rival | 50 | Gracioso y justo. {h12} | Gracioso, no justo. Te multaron. {h7 p-15 d-4}
# cancha CAM x2
Contra perfecta: tres contra dos y la llevás vos.
- Sigo solo | @gambeta 44 | Te comiste la cancha y definiste. {g1 h13 n2} | Había dos libres. Te lo recordaron. {d-6 h-3}
- Espero y suelto | @pase 58 | En el momento justo. Gol. {a1 h6 d6 n1} | Medio segundo tarde. {d-2}
- Abro para el costado | 66 | Centro, rebote, adentro. {a1 d4} | Se apuró y la perdió. {d-1}
# cancha CAM pj>15 x2
Minuto 88, pelota larga a tu espalda y el rival sale disparado.
- Corro con él | @sprint 54 | Lo alcanzaste y se la sacaste con la punta. {h9 d6 n2} | No llegaste. Nadie hubiera llegado. {f-3 c-2}
- Lo agarro de la camiseta | 60 | Amarilla barata. Ganamos. {d5 h2} | Era último hombre. {l6 d-4}
- Grito para que salga el arquero | 55 | Salió y la reventó. Abrazo. {d4 c3} | Se miraron los dos. {c-5 h-3}
# cancha CAM pj>20
Sale un rival y el cambio deja un hueco en su banda. Lo viste antes que nadie.
- Le aviso al técnico | @pizarra 56 | Movió una pieza y ganamos. {d10 n2} | Movió la pieza que no era. {d-1}
- Me corro yo para ahí | 55 | Tres llegadas y un gol. {g1 h5 d2} | Te retaron por dejar tu lugar. {d-6}
- Le hago señas al que está más cerca | Entendió a la segunda. {a1 c2}
# cancha CAM pj>10
Última práctica: el técnico busca quién patea los penales.
- Me anoto | @tiro 62 | Cinco de cinco. Sos el elegido. {g2 d5 h4 n1} | Le pegaste al utilero. {c-2 h1}
- Recomiendo a otro | Acertaste: no falla nunca. {d4 c2}
- Desafío al arquero titular | 50 | Le hiciste cuatro de cinco. {g1 c3} | Te atajó tres. {c-3}
# cancha x2 pj>25
Partido a cancha llena. Te enterás de que en la platea hay un enviado de otro club.
- Juego para el equipo | Hizo una sola anotación: "siempre bien parado". {p15 d5 n1} // Se fue en el entretiempo. Ganaron igual. {d5 c2}
- Juego para él | 42 | Te salió todo. {p60 h4 n2} | Te salió todo al revés. {d-7 h-4}
- Me olvido de que está | @equilibrio 58 | Jugaste el mejor partido del mes. {n3 h7 p30} | No te pudiste olvidar. {c-4}
# cancha pj>30
Gana el equipo y a vos te reemplazan a los 55.
- Choco la mano con todos | El técnico te puso titular en la siguiente. {d6 c1}
- Le pregunto por qué, en privado | Te cuidaba para el miércoles. {d4 f3}
- Me voy directo al vestuario | 35 | Nadie lo vio. {c-1} | Lo vieron todos. {d-8 h-4}
# cancha 24-41 pj>70 x2
Semifinal de copa, prórroga y ya no dan las piernas.
- Pido seguir | @sprint 50 | Y corriste hasta el final. Pasamos. {h11 t10 f-5 d4} | Te acalambraste en la última. {f-8 h3}
- Pido el cambio | Entró un pibe y lo resolvió. {d4 f2 t6} // Entró un pibe y se puso nervioso. {d2 f2}
- Camino, pero ordeno | @pizarra 55 | Jugaste con la voz. Pasamos. {d8 h6 t8} | Te quedaste sin voz también. {c-3}
# cancha CAM
Cancha mojada y pelota rápida. El rival resbala.
- Gambeteo a todo lo que se mueve | @gambeta 52 | Parecían bolos. {h10 n2} | El que se resbaló fuiste vos. {f-3 c-1}
- Remate de lejos | @tiro 48 | Picó, aceleró y entró. {g1 h8} | Picó y salió. {c-1}
- Pases cortos | El técnico contó doscientos. {d6 n1}
# cancha CAM pj>12
Un compañero se equivocó y fue gol de ellos. Está mirando el piso.
- Lo levanto y le doy la siguiente | La jugó bien. Empatamos. {d6 c5 h3}
- Lo reto | 40 | Reaccionó con bronca y fue figura. {d3} | Se apagó del todo. {d-5 c-3}
- Busco el empate yo | @tiro 42 | Lo hiciste y se lo dedicaste. {g1 h10 c4} | Casi. {c-1}
# hinchada pj>10 x2
Hay fila de hinchas a la salida y estás muerto de cansancio.
- Firmo hasta el último | Cuarenta minutos. El último te hizo un dibujo. {h7 c3 f-1}
- Saco una foto con todos juntos | Salió movida y es perfecta. {h5 c2}
- Saludo desde el auto | 50 | Entendieron. {h1 f2} | Uno lloraba. Lo viste por el espejo. {h-4 c-3}
# hinchada pj>30 L
Una escuela de Lanús le quiere poner tu nombre a la canchita.
- Acepto y pago los arcos | Inauguraste pateando un penal. Te lo atajó una nena. {h10 c6 p-4}
- Pido que le pongan el de la maestra de gimnasia | Cuarenta años enseñando. Aplaudieron diez minutos. {h11 c8}
- Jugamos un partido contra los de séptimo | @jueguitos 55 | Empataste sobre la hora. Te dejaron. {h10 c6} | Perdiste cinco a dos. Golazos. {h9 c5}
# hinchada pj>45 L
Te cruzás en el supermercado con un hincha que te criticó toda la temporada.
- Lo saludo primero | Terminó cargándote las bolsas. {h6 c4}
- Le pregunto qué haría él | 60 | Te dibujó el equipo en una servilleta. No estaba mal. {h5 n1} | Te retuvo cuarenta minutos en la góndola de los yogures. {c-2 h3}
- Cambio de pasillo | Él también cambió. {c-1}
# hinchada pj>50
Un chico te pide la camiseta con un cartel enorme.
- Se la llevo hasta la tribuna | Se la puso arriba de la campera. {h8 c4}
- Le cambio el cartel por la camiseta | El cartel está en tu cuarto. {h9 c6}
- Le prometo la del próximo partido | 70 | Cumpliste. Te esperó con toda la familia. {h9 c4} | Lo buscaste y no lo encontraste. {c-3 h2}
# prensa pj>15 x2
Sos la figura y te ponen cinco micrófonos.
- Nombro a los once | Te olvidaste de uno. Era el arquero. {h4 d5}
- Digo lo que pienso del partido | 60 | Claro y corto. Lo compartieron técnicos. {h6 c3} | El rival lo pegó en su vestuario. {c-2 d-2}
- Le paso el micrófono al que debutó | Habló tres minutos de su abuela. {h8 d4 c3}
# prensa pj>35
Un diario te pone un cuatro por un partido que jugaste bien.
- Lo recorto y lo pego en el armario | Combustible para todo el año. {n3 c3}
- Llamo al periodista | 40 | Reconoció que llegó tarde y vio un tiempo. {c5 h3} | Al otro domingo te puso un tres. {c-4}
- No leo los puntajes | Mentira: los lee tu vieja y te llama. {c3}
# redes pj>15 x2
Te etiquetan en un desafío de jueguitos.
- Lo hago en vivo | @jueguitos 56 | Terminaste de espaldas. Dos millones de vistas. {h9 c4 p8} | Se te fue a la pileta del vecino. Más vistas todavía. {h6 c-1}
- Lo hago con el plantel | Cada uno, un toque. Duró nueve minutos. {d5 h6 c3}
- Lo dejo pasar | Tres días después nadie se acordaba. {c1}
# redes 20-41
Un video tuyo cocinando se hizo famoso.
- Hago uno por semana | 55 | Milanesa, guiso, flan. Te piden un libro. {p45 h7 c4} | El técnico preguntó si entrenás o cocinás. {d-6 p15}
- Invito a un compañero por capítulo | El arquero quemó agua. {h6 d4 p15}
- Fue uno y listo | Siempre hay que dejarlos con ganas. {c2 h1}
# medico pj>10 x2
El kinesiólogo te prueba antes de darte el alta.
- Hago la prueba completa | @equilibrio 62 | Firme como una estatua. Alta. {f7 c3} | Todavía no. Una semana más. {l5 f3}
- Digo que estoy diez puntos | 40 | Estabas. {f2 d4} | Estabas siete. {f-6 l14}
- Pido una semana extra | Nadie te apuró. {l5 f5}
# medico 26-41
El cuerpo ya no perdona dos partidos por semana.
- Arreglo con el técnico cuáles jugar | Elegiste bien los importantes. {f7 d3 l6}
- Duermo nueve horas y como mejor | No tiene gracia. Funciona. {f7 c2}
- Aprieto los dientes | 42 | Los jugaste todos. Nadie sabe cómo. {h7 d6 f-5} | El gemelo sí sabía. {f-7 l16}
# medico 17-41
Vacunas, análisis y un médico que no sonríe.
- Pregunto qué pasa | Era una tontería: hierro bajo. Lentejas y a otra cosa. {f5 c1}
- Espero que me llame él | 60 | No llamó. Estabas bien. {c-1} | Llamó. Había que parar tres semanas. {l9 c-4}
- Le hago un chiste hasta que se ríe | @equilibrio 50 | Lo lograste haciendo equilibrio en la camilla. {c5 f2} | No se rió. Te mandó más análisis. {c-1}
# familia 17-30
Tu hermana menor juega en la Primera femenina y también arranca.
- Voy a verla a todos los partidos | Te saca cara de arquera enojada. {c8 h4}
- Entrenamos juntos los lunes | @gambeta 50 | Aprendiste tres amagues. {n4 c6} | Aprendiste que te saca la pelota. {n2 c5}
- La llevo a la tele conmigo | Habló mejor que vos. {h7 c5}
# familia 22-41
Tu pareja consiguió trabajo en otra ciudad.
- Nos organizamos: fines de semana partidos | Mucha ruta y mucho mate. {c5 f-2}
- Le pido que espere un año | 40 | Esperó. Te cobró cada mes. {c4} | No esperó. {c-9}
- Nos mudamos a mitad de camino | Viajan los dos lo mismo. Nadie gana, nadie pierde. {c7 f-1}
# familia 25-41
Tu hijo te pide que lo lleves a probarse al club rival.
- Lo llevo | Quedó. Ahora te toca ir con gorra. {c6 h-5}
- Le propongo Lanús | 65 | Entró llorando, salió de granate. {c8 h6} | Dijo que no quería jugar donde jugaste vos. {c-3}
- Le pregunto qué quiere él | Quería tocar la batería. {c8}
# casa 17-25
Tu compañero de pensión se va del club y quedás solo.
- Sigo en contacto todos los días | Hoy es tu mejor amigo. {c7}
- Pido otra habitación | La nueva tiene ventana. {c3 f2}
- Me concentro en el fútbol | 50 | Mejoraste un montón. {n4 c-2} | La cena, solo, pesa. {c-7 n1}
# casa 19-41 x2
Domingo sin fútbol. Te invitan a tres cosas a la vez.
- Asado en lo de mis viejos | Siesta incluida. {c8 f1}
- Cancha: a ver a los suplentes | Te vieron todos. Hasta el técnico. {d5 h5}
- Nada: sillón | Se te durmieron las piernas. Bien. {f4 c2}
# casa 20-41
Empezás a estudiar inglés.
- Todos los días media hora | Ya entendés las canciones. Algunas mejor no. {c5 n1}
- Mirando películas | 50 | Hablás como un detective. {c5} | Te dormís en los créditos. {c1 f1}
- Con un compañero extranjero | Le enseñaste a decir "ni en pedo". {c5 d3}
# casa 21-41 p>60
Querés hacer un quincho en el fondo de tu casa.
- Lo hago yo | @equilibrio 45 | Quedó derecho. Casi. {c9 p-8} | Te caíste de la escalera. {f-5 l6 p-8}
- Contrato a alguien | Quedó precioso. Tardó un año. {c5 p-25}
- Lo hacemos con el plantel | Catorce tipos, tres martillos. Inolvidable. {c7 d5 p-10}
# noche 19-35 x2
Terminó el partido, ganaron, y hay festejo.
- Voy y me vuelvo temprano | 75 | Una hora justa. {c5} | Una hora justa que duró cinco. {f-5 d-4}
- Voy con todo | 42 | La noche de la que todavía hablan. {c9 f-3 d2} | La noche de la que habla el presidente. {d-10 h-4 f-4}
- Festejo en casa con los míos | Pizza en el piso. {c6 f2}
# noche 22-41
Te ofrecen cantar en una peña llena de gente.
- Canto una chacarera | Desafinaste con dignidad. {h7 c5}
- Zapateo | @equilibrio 48 | La peña se vino abajo. {h10 c6} | Te viniste abajo vos. {f-2 h5}
- Aplaudo desde la mesa | Empanadas con cuchillo y tenedor: eso sí te criticaron. {h-1 c2}
# viaje x2
Nueve horas de micro y se rompió el aire.
- Abro todas las ventanas | Entró una paloma. Ahora es la mascota. {c5 d2}
- Armo un torneo de truco | 55 | Ganaste el ancho y el respeto. {c5 d3} | Te mintieron hasta los de la Cuarta. {c1}
- Me duermo en el pasillo | 50 | Dormiste como un bebé. {f4} | Te pisaron nueve. {f-2 c-2}
# viaje pj>15
El equipo visita un hospital antes de un partido de visitante.
- Me quedo más tiempo que los demás | Perdiste el micro. No te arrepentís. {c9 h5}
- Les hago trucos con la pelota | @jueguitos 60 | Te pidieron otra hasta los médicos. {c8 h7} | Volteaste un florero. Se rieron más. {c7 h5}
- Reparto camisetas | No alcanzaron. Mandaste más desde el club. {h6 c4 p-3}
# plata pj>35 x2
Un sponsor quiere tu cara en todos los colectivos.
- Firmo | Te ves en la parada. Es raro. {p55 h3}
- Firmo si ponen también a las chicas del equipo | 65 | Aceptaron. Quedó mucho mejor. {p45 h9 c4} | Buscaron a otro. {c3}
- Les pido más | 48 | Pagaron el doble. {p110} | Pusieron a un actor. {c-2}
# plata 24-41 p>150
Tu compañero de siempre quiere abrir una escuelita de fútbol con vos.
- Vamos a medias | 70 | Ciento veinte chicos y una lista de espera. {p70 h6 c6} | No dio ganancia. Tampoco ganas de cerrarla. {p-30 h4 c4}
- Pongo plata y que la lleve él | Te manda fotos todos los sábados. {p15 c4 h2}
- Ahora no puedo | La abrió igual, con tu foto en la pared. {h1}
# plata 20-41 p>100
Te llega una carta: debés un impuesto que no conocías.
- Lo pago ya | Dolió. Dormiste. {p-35 c2}
- Lo reviso con alguien que sepa | 60 | Era un error de ellos. {c4} | Era peor. {p-60 c-3}
- Hago como que no llegó | 20 | Increíble: prescribió. {c-2} | Llegó otra, con intereses. {p-90 h-3 c-5}
# coima pj>30 20-41
Un amigo de un amigo te pregunta, como al pasar, si hoy juega el nueve.
- "Mirá la formación cuando salga" | Cambió de tema. Entendiste por qué preguntaba. {c3 d2}
- Se lo cuento al club | Dieron una charla a todo el plantel. Eran varios los preguntados. {d6 h4 c3}
- Le contesto, es un dato nomás | 45 | No pasó nada, pero no dormiste. {c-5} | Lo usaron para apostar. Te llamaron a declarar. {h-8 d-9 c-6 tur1}
# coima 22-41 pj>55
Te ofrecen "invertir" en una página de apuestas con otro nombre.
- No, y le explico por qué | Escuchó. Se bajó él también. {c5 h2}
- No, y corto | Hiciste bien. {c3}
- Pongo la plata a nombre de mi primo | 30 | Ganaste plata y un miedo nuevo. {p90 c-9 tur1} | Los jugadores no pueden. Lo sabías. {p-40 h-16 d-12 l35 c-8}
# afuera X x2
Primer partido de titular lejos de casa. Te chiflan el acento.
- Contesto en la cancha | @gambeta 50 | Salieron imitando tu acento, con cariño. {h9 n3 c4} | Todavía no te entienden. {c-4}
- Le pregunto todo al capitán | Te dibujó medio equipo en un vaso de plástico. {d7 c3}
- Juego simple y miro | Aprendiste cómo se juega ahí. {n3 d3}
# afuera EUR x2
Allá se entrena con cámaras, sensores y una pantalla gigante.
- Me aprendo todo el sistema | @pizarra 56 | El ayudante te usa de ejemplo. {n6 d7} | Te perdiste en la tercera flecha. {d-2 n1}
- Pido que me lo traduzcan al potrero | 55 | El técnico se enamoró de tus metáforas. {d8 c4} | Nadie entendió qué es un potrero. {c-1}
- Hago lo mío | 50 | Resulta que lo tuyo estaba bien. {n3 h4} | La pantalla dice que no. {d-6}
# afuera X pj>40
Conseguís un departamento con vista al mar y cero ganas de cocinar.
- Me traigo a mi vieja un mes | Dejó el freezer lleno y el vecindario organizado. {c11 f2 p-5}
- Como con los del equipo | Ya pedís sin mirar la carta. {d5 c4}
- Aprendo un plato del lugar | @equilibrio 52 | Lo cocinaste para todos. {c8 d4} | Activaste la alarma del edificio. {c-1 d2}
# afuera X 24-41
En tu club nuevo hay un pibe argentino de 17 que no habla con nadie.
- Le ofrezco mi casa | Ahora son dos y media pizza. {c8 d4}
- Lo invito a practicar juntos | @pase 58 | Se entienden como si fueran de la misma cuadra. {n3 d6 c4} | Le cuesta, pero vuelve siempre. {c4}
- Le paso mi número | Te llamó a las tres de la mañana. Hiciste bien. {c6}
# grande 31-41 x2
Te ponen en la charla previa para que cuentes cómo se gana una final.
- Cuento una que perdí | Nadie respiraba. {d9 c5 h3 t4}
- Dibujo la jugada en la pizarra | @pizarra 60 | La hicieron igual y fue gol. {d8 n2 a1} | Dibujaste doce jugadores. {c2 d1}
- Les digo que disfruten | 60 | Jugaron sueltos. {d6 c4 t4} | Demasiado sueltos. {d-4}
# grande 32-41 x2
Te toca correr al más rápido del torneo.
- A ver quién puede | @sprint 44 | Lo cansaste. A los 36. {h13 f-3 c5} | Te pasó con balizas. {c-3 f-3}
- Le hablo | 55 | Te contó su vida y se olvidó de correr. {d5 c4} | Ni te contestó. Te pasó igual. {c-1}
- Me paro dos metros atrás | Viejo y sabio. {n3 d4}
# grande 33-41
Un pibe te confiesa que tenía tu figurita en la carpeta.
- Le firmo la carpeta | La tenía todavía. {c9 h4}
- Le pregunto si me cambia por otra | "Por vos me daban tres". {c8 h3}
- Lo bailo en la práctica | @gambeta 50 | Ahora tiene otra historia para contar. {c6 n2 h3} | Te bailó él. Lo abrazaste. {c5 f-1}
# seleccion n>74 17-22 L
Te llaman para la Sub-20.
- Voy a comerme la cancha | @tiro 50 | Figura del torneo juvenil. {n5 h9 c6 p20} | Te costó el ritmo, pero aprendiste. {n3 c1}
- Voy a aprender | Volviste con tres amigos y otra velocidad. {n5 c6}
- Le pido permiso al técnico primero | Te llevó él al aeropuerto. {d8 n3}
# seleccion n>80 pj>90 22-35
Partido con la Selección y te toca entrar con el resultado en duda.
- Encaro | @gambeta 46 | Un país entero gritó tu apellido. {h15 c10 n2 sel2} | Te temblaron las piernas. Le pasa a todos. {c-3 sel1}
- Cuido la pelota | @equilibrio 58 | El técnico te dio la mano mirándote a los ojos. {c7 h6 sel3} | La perdiste cerca del córner. {c-3 sel1}
- Miro al banco y espero indicaciones | "Jugá", te gritaron. Y jugaste. {c5 h4 sel2}
# hinchada h>55 pj>90 L
Te quieren hacer socio honorario.
- Pido que sea mi abuelo | Lo llevaste del brazo hasta el medio de la cancha. {h12 c12}
- Acepto y pago la cuota igual | El tesorero enmarcó el recibo. {h10 c4}
- Digo que todavía falta | 65 | Tomaron nota: te lo dieron a fin de año. {h9 d3} | Se olvidaron. Siempre se olvidan. {h2 c-1}
# redes h<35 pj>25 L
La gente no te quiere. Lo leés todos los días.
- Borro todo y entreno | Dejaste de leer y empezaste a jugar. {n4 c6}
- Voy a la próxima peña a dar la cara | 60 | Entraste con silbidos y saliste con un abrazo. {h15 c4} | Fue largo. Escuchaste todo. {h5 c-4}
- Contesto con un gol | @tiro 42 | Silencio, y después tu nombre. {g1 h16 c6} | Al palo. Hasta el palo está en contra. {c-5}
# entrena d<35 pj>10
Hace cinco partidos que no jugás ni un minuto.
- Le gano al titular en la práctica | @quite 52 | No te pudo pasar. El domingo, adentro. {d17 n2} | Tampoco fue hoy. {d-2 c-2}
- Le pregunto de frente | 60 | Te dijo qué le faltaba ver. Se lo mostraste. {d14 c2} | "Seguí trabajando". Otra vez. {c-4}
- Pido jugar en la Reserva | Dos goles en contra, dos a favor y noventa minutos. Sirvió. {d9 n2 f2}
# medico f<35 20-41
El preparador físico te muestra un gráfico. La línea va para abajo.
- Empiezo de cero: un mes de base | Aburridísimo. Volviste. {f16 l8}
- Cambio la alimentación | 65 | Dejaste el pan. Te extraña el panadero. {f10 c-1} | Duró hasta el cumpleaños de tu suegra. {f3}
- Doblo el entrenamiento | 38 | El gráfico pegó la vuelta. {f13 n1} | El gráfico se quedó sin hoja. {f-6 l20}
# casa c<35
No tenés ganas de nada. Ni de jugar.
- Lo cuento | No estabas solo. Cambió todo desde ese día. {c17 d2}
- Me tomo una semana | Volviste con ganas de patear hasta piedras. {c14 l5}
- Sigo como si nada | 30 | Se fue de a poco. {c6} | No se fue. {c-6 n-2 h-3}
# vestuario d>75 pj>30
El técnico confía tanto en vos que te pregunta por los refuerzos.
- Le recomiendo a un amigo | 55 | La rompió. Te debe un asado. {d5 c5 a1} | No tocó una pelota. Ahora te pregunta menos. {d-9}
- Le recomiendo al mejor, aunque juegue en mi puesto | Se sacó el sombrero. {d8 h4 n2 l4}
- Le digo que eso es trabajo de él | "Bien contestado". {d4}

`;
const EF = { n: 'n', f: 'f', c: 'c', d: 'd', h: 'h', p: 'p', g: 'g', a: 'a', l: 'l', t: 't', cap: 'cap', tur: 'tur', sel: 'sel' };
const efectos = (t) => Object.fromEntries([...t.matchAll(/([a-z]+)(-?\d+)/g)].map(([, k, v]) => { if (!EF[k]) throw new Error(`Efecto desconocido: ${k}`); return [k, +v]; }));
const salida = (t) => t.split(' // ').map((x) => { const m = x.trim().match(/^(.*?)\s*\{(.*)\}$/s); return [m[1], efectos(m[2])]; });
// Los puestos exactos y la posición general de cada uno
export const CODIGO = { ARQ: 'ARQ', LD: 'LAT', CEN: 'CEN', LI: 'LAT', VC: 'VC', VI: 'VI', ENG: 'ENG', ED: 'EXT', EI: 'EXT', DC: 'DC' }, CODIGOS = ['ARQ', 'DEF', 'MED', 'DEL', ...new Set(Object.values(CODIGO))];
const JUEGOS = ['tiro', 'atajar', 'quite', 'pase', 'gambeta', 'cabezazo', 'pizarra', 'equilibrio', 'jueguitos', 'sprint'];
const condicion = (t) => {
  const r = { pos: null, de: 17, a: 45, veces: 1, donde: '', min: [], cap: null, tur: false };
  for (const x of t) { let m; if (['L', 'F', 'X', 'I', 'EUR'].includes(x)) r.donde = x; else if ((m = x.match(/^(\d+)-(\d+)$/))) [r.de, r.a] = [+m[1], +m[2]]; else if ((m = x.match(/^x(\d)$/))) r.veces = +m[1]; else if ((m = x.match(/^(pj|h|d|p|n|f|c)([<>])(\d+)$/))) r.min.push([m[1], m[2], +m[3]]); else if (x === 'cap') r.cap = 1; else if (x === 'nocap') r.cap = 0; else if (x === 'turbio') r.tur = true; else if (x === 'CAM' || x.split(',').every((k) => CODIGOS.includes(k))) r.pos = x === 'CAM' ? ['DEF', 'MED', 'DEL'] : x.split(','); else throw new Error(`Condición desconocida: ${x}`); }
  return r;
};
const opcion = ([t, ch, bien, mal]) => { const m = ch.match(/^(?:@([a-z]+) )?(\d+)$/); if (!m || !mal || (m[1] && !JUEGOS.includes(m[1]))) throw new Error(`Opción mal escrita: ${t}`); return { t, pr: +m[2] / 100, j: m[1], bien: salida(bien), mal: salida(mal) }; };
export const CONSIGNAS = TEXTO.trim().split(/^# /m).filter(Boolean).map((b, id) => { const [cab, t, ...op] = b.trim().split('\n'), [tema, ...c] = cab.trim().split(/\s+/); return { id, tema, si: condicion(c), t, op: op.map((o) => { const p = o.replace(/^- /, '').split(' | '); return p.length === 2 ? { t: p[0], pr: null, bien: salida(p[1]) } : opcion(p); }) }; });
// Si una consigna le puede tocar a este jugador en este momento. e: la carrera; zona: las letras del lugar donde juega (vacío en Lanús).
export function puede(q, e, zona = '') {
  const s = q.si; if (s.pos && !s.pos.includes(e.p) && !s.pos.includes(CODIGO[e.pu])) return false; if (e.e < s.de || e.e > s.a) return false; if ((e.us[q.id] ?? 0) >= s.veces) return false;
  if (s.donde === 'L' ? e.club : s.donde && !zona.includes(s.donde)) return false; if (s.cap === 1 && (!e.cap || e.club)) return false; if (s.cap === 0 && e.cap) return false; if (s.tur && !e.tur) return false;
  return s.min.every(([k, o, v]) => { const x = { pj: e.pj + e.afpj, h: e.h, d: e.d, p: e.plata, n: e.n, f: e.f, c: e.c }[k]; return o === '>' ? x > v : x < v; });
}
