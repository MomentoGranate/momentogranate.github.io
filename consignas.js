// Las situaciones de Tu carrera granate. Todo inventado: sin nombres de personas reales.
// Cada una: "# tema condiciones", el texto y las opciones. Condiciones: puestos (ARQ DEF MED DEL; CAM es cualquiera menos el arquero), edades (17-22),
// L solo en Lanús, F en otro club, X en otro país, I donde hablan otro idioma, EUR en Europa, pj>40, h>60, d<40, p>200 (plata en miles), cap y nocap, turbio, x2 (puede salir dos veces).
// Opción: "- lo que se elige | lo que pasa {efectos}" si es seguro, o "- lo que se elige | chance | si sale bien {…} | si sale mal {…}".
// Efectos: n nivel, f físico, c cabeza, d técnico, h hinchas, p plata en miles de dólares, g gol, a asistencia, l parte de la temporada perdida (%), t chance extra de título (%), sel partidos en la Selección.
const TEXTO = `
# casa 17-20 L
Estás en la pensión del club y extrañás a tu familia. El domingo hay entrenamiento optativo.
- Me quedo a entrenar | El cuerpo técnico te vio solo en la cancha y lo anotó. {d8 n2 c-3}
- Viajo a mi casa | Volviste con la cabeza limpia y un táper lleno. {c9}
# casa 17-19
Terminás el secundario o te entrenás doble turno.
- Termino el secundario | Cumpliste con los dos. En tu casa, orgullo. {c7 d2}
- Doble turno | 60 | Diste un salto físico. {f6 n3} | Te sobrecargaste y paraste un mes. {f-4 l12}
# entrena CAM 17-21 L
Primer entrenamiento con la Primera. Te toca marcarte con el capitán.
- Juego como siempre | 60 | Le gustó que no te achicaras. {d9 n2} | Te pasó por arriba. Aprendiste. {n1 c-3}
- Voy con respeto | Nadie se quejó, nadie se acordó. {d2}
# vestuario 17-20 L
Te piden cantar una canción arriba de la silla por el debut.
- Canto una cumbia a los gritos | 75 | Te aplaudió hasta el utilero. {c6 d3} | Desafinaste tanto que todavía te cargan. {c2 h2}
- Pido que me lo perdonen | No zafaste: cantaste igual, y sin ganas. {c-2}
# plata 17-21
Cobrás tu primer sueldo en serio.
- Se lo doy a mi vieja | Lloró media hora. Vos también. {c9}
- Me compro unos botines caros | Son lindos. Ampollan. {p-1 f-1 c2}
- Lo guardo | Primera decisión de grande. {p5}
# plata 17-23
Un representante conocido te ofrece llevar tu carrera y te regala los botines.
- Firmo con él | 50 | Te ordenó los números y la agenda. {p40 c3} | Filtró que te querías ir. A la gente no le cayó bien. {h-8}
- Sigo con mi familia | Decisión tranquila. {c4 h2}
# entrena 17-24 CAM
El técnico te quiere probar en otro puesto. No es el tuyo.
- Acepto | 60 | Le encontraste la vuelta y ahora sos más completo. {n5 d7} | No te sentiste cómodo y perdiste ritmo. {n-1 d3}
- Le digo que prefiero mi lugar | 45 | Lo entendió y te dio la chance donde rendís. {n2 d4} | No le gustó. Vas al banco un tiempo. {d-9}
# clasico 17-23 L
Se lesiona el titular en la semana del clásico con Banfield. El técnico te pregunta si estás.
- Estoy | 55 | Partidazo. La tribuna cantó tu apellido. {h14 n3 d6} | Te pesó. Se habló toda la semana. {h-6 c-4}
- Prefiero ir de a poco | Fuiste al banco. Nadie se enojó, nadie se enteró. {d-4}
# entrena 17-22
Te bajan a la Reserva por dos semanas.
- Juego como si fuera una final | La rompiste y volviste al tercer día. {n3 d7}
- Voy de mala gana | Se notó desde la platea. {d-8 c-3}
# casa 17-22
Tus amigos del barrio te invitan al torneo del sábado.
- Juego un rato, sin meter la pierna | 70 | Ganaron y te comiste tres choripanes. {c7 f-1} | Un pozo, un tobillo, tres semanas. {l12 d-6}
- Voy a mirar | Hiciste de técnico. Perdieron. {c4}
# redes 17-23
Tu cuenta pasó de 800 seguidores a 60 mil en una semana.
- La maneja un amigo | Fotos lindas, cero problemas. {h3}
- Contesto todo yo | 45 | La gente te siente cerca. {h7} | Le contestaste a uno que no tenías que contestarle. {h-6 c-4}
- Borro la aplicación | Dormís mejor que nunca. {c6}
# entrena 17-21
Un veterano del plantel te dice que hacés todo apurado.
- Le pido que me ayude | Se quedó con vos después de hora, todo el mes. {n4 c3}
- Le digo que juego así | 35 | Le gustó tu carácter. {d4 n1} | Te dejó de hablar hasta la primavera. {c-4}
# casa 17-20
Tu viejo te da indicaciones a los gritos desde la platea.
- Hablo con él en casa | Entendió. Ahora te grita bajito. {c6}
- Hago como que no lo escucho | Lo escuchó todo el estadio. {c-2 h1}
# viaje 17-20
Primer viaje en avión con el plantel. Te toca el asiento del medio.
- Duermo como puedo | Llegaste con el cuello torcido. {f-1 c1}
- Me quedo charlando con el arquero suplente | Sabe más de fútbol que cualquiera. {c4 n1}
# entrena 17-22
La nutricionista encontró alfajores en tu bolso.
- Se los convido | Se comió uno. Quedó entre ustedes. {c4}
- Digo que son de un compañero | Tu compañero se enteró. {c-3 d-2}
- Los tiro delante de ella | Te felicitó. Te dolió. {f4}
# medico 17-23
Pegaste el estirón tarde y te duelen los tendones.
- Paro diez días | El cuerpo lo agradeció. {f6 l5}
- Sigo con hielo | 45 | Se pasó solo. {n2 d3} | Terminó siendo un mes. {f-5 l15}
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
- Lo hago entero | 75 | Volaste todo el año. {f8 n2} | Te pasaste de carga y arrancaste cansado. {f-3}
- Hago lo de todos | Cumpliste. {f2}
# entrena x2
Llega un técnico nuevo y arranca de cero con todos.
- Me quedo después de hora | Le gustó tu actitud. {d8 f-1 n1}
- Le pido una charla | 55 | Te explicó qué quiere de vos. {d10 n1} | Le pareció apurado. {d-4}
# vestuario CAM
El técnico te sacó a los 40 minutos y saliste caliente.
- Pateo una botella | 25 | Le pegaste a un tacho, hizo gracia. {c2} | La botella pasó cerca del presidente. {d-9 h-2}
- Me siento y me callo | Mañana será otro día. {d3}
- Lo saludo y voy al banco | Se lo contó a todos como ejemplo. {d6 c-1}
# vestuario
Dos compañeros se pelearon en la práctica y quedaste en el medio.
- Los separo | 80 | Terminaron tomando mate. {d4 c2} | Ligaste vos la piña. {f-2 c-2}
- Miro para otro lado | La cosa siguió en las duchas. {c-2}
# vestuario pj>30
El plantel elige quién habla por los premios atrasados.
- Voy yo | 60 | Cobraron todos el viernes. {c4 d-1 p15} | Quedaste marcado con los dirigentes. {d-6}
- Que vaya el capitán | Le salió bien igual. {p10}
# entrena
En la práctica, el técnico para el equipo titular y no estás.
- Le gano al titular en el reducido | 55 | El sábado jugaste vos. {d9 n2} | Lo pasaste por arriba y no alcanzó. {n1}
- Le pregunto qué me falta | Te lo dijo sin vueltas. Tomaste nota. {n3 c1}
# entrena
Te proponen trabajar con un analista de video.
- Todos los martes | Empezaste a ver el partido un segundo antes. {n5}
- Prefiero la cancha | Metiste cien pases más por día. {n2 f1}
# vestuario
Nadie quiere compartir habitación con el que ronca. Te miran a vos.
- Acepto y compro tapones | Le salvaste la concentración al grupo. {d3 c1}
- Sorteamos | 50 | Zafaste. {c3} | Te tocó a vos, todo el año. {c-4 f-1}
# entrena CAM 21-41
El técnico cambia el esquema y tu puesto queda en duda.
- Me adapto | 65 | Rendiste en el lugar nuevo. {n3 d8} | Te costó medio campeonato. {d-3 c-3}
- Le muestro números de cómo rindo mejor | 40 | Te hizo caso. {d6 n1} | Te contestó con otros números. {d-5}
# vestuario
Cumple años el utilero, 40 años en el club.
- Junto plata entre todos para un regalo | Le dieron un viaje. Lloró el vestuario entero. {d5 c6 p-2}
- Le regalo mi camiseta | La colgó en la utilería. {c4}
# entrena
Hay fecha doble y calor de enero.
- Pido jugar los dos | 45 | Fuiste el mejor de la semana. {h6 d5 f-3} | Acalambrado a los sesenta. {f-6 l6}
- Aviso que uno solo | El técnico agradeció la sinceridad. {f3 d1}
# vestuario nocap pj>110 L
El capitán se va y el plantel te propone la cinta.
- La acepto | 75 | Capitán de Lanús. No se le explica a cualquiera. {h11 d7 c4 cap1} | Al principio te pesó, pero la llevás. {h5 c-3 cap1}
- Que la lleve otro | Hablás igual, sin cinta. {d1}
# vestuario cap L
Sos el capitán y un compañero llega tarde por tercera vez.
- Lo hablo aparte | Tenía un problema en la casa. Se acomodó. {d5 c2}
- Le pongo la multa | 60 | Pagó un asado para todos. {d4} | Se armaron dos grupos. {c-5}
# vestuario cap L
Racha sin ganar. El plantel espera que digas algo.
- Junto a todos sin el técnico | 60 | Se dijeron todo y ganaron tres seguidos. {d6 h4 n1} | Salió en los diarios al otro día. {d-6}
- Le pido al técnico que afloje | 50 | Aflojó y soltó al equipo. {d5 c3} | Se lo tomó mal. {d-7}
# entrena
Se rompe el micro camino al partido. Llegan con lo justo.
- Entro en calor en el pasillo | Tacos contra el cemento y a jugar. {f-1 d3}
- Pongo música y bajo los nervios de todos | Entraron cantando y ganaron. {c4 d3}
# noche 19-41
Cumpleaños de un compañero, dos días antes del partido.
- Paso un rato | 55 | A las doce estabas en tu casa. {c3} | Apareció una foto a las cuatro de la mañana. {h-8 d-8}
- Me quedo en casa | Descansaste. El grupo te cargó un poco. {f3}
- Invito yo y cierro el lugar | 35 | Unió al grupo y ganaron cinco seguidos. {d5 c5 p-6} | Se enteró el presidente. {d-12 h-4 p-6}
# noche 18-30
Te presentan a alguien en una fiesta y te pide salir el viernes. El sábado jugás.
- Le propongo el domingo | Le pareció mejor plan. {c6}
- Voy el viernes igual | 40 | Metiste el partido de tu vida. {n2 c5} | Bostezaste en el himno. {d-6 f-3}
# noche 20-41
Partida de cartas en la concentración, por plata.
- Juego poco y me voy a dormir | Perdiste lo de un café. {c2}
- Me quedo hasta el final | 45 | Le ganaste el reloj al preparador de arqueros. {p3 c4} | Perdiste, dormiste mal y jugaste peor. {p-8 f-2 d-3}
# noche 21-41 p>150
Te ofrecen ser socio de un boliche.
- Pongo la plata | 25 | Explotó. Entrás gratis y cobrás. {p120 h-1} | Lo clausuraron a los dos meses. {p-90 c-5}
- Ni loco | El que se metió todavía está pagando. {c2}
# familia 20-34
Vas a tener un hijo y la fecha cae justo el día de una final.
- Me quedo en el parto | Llegó con tres kilos y medio. El plantel le dedicó el partido. {c14 h6 d-1}
- Juego y después corro | 60 | Llegaste con los botines puestos, diez minutos antes. {c10 h7 t4} | Llegaste tarde. Te lo van a recordar. {c-6 d4}
# familia 19-41
Tu viejo se enferma en plena temporada.
- Pido licencia y lo acompaño | Salió adelante. El club te bancó. {c8 l12 h3}
- Juego y voy de noche al sanatorio | 50 | Se la dedicaste en cada partido. {h6 c2 f-4} | No diste más y se notó. {c-9 f-5 n-1}
# familia 21-36
Te separás en la mitad del campeonato.
- Empiezo terapia | Te ordenó más que cualquier pretemporada. {c10}
- Me refugio en el entrenamiento | 50 | Vivías en el predio y mejoraste. {n4 f3 c-2} | Te fuiste apagando. {c-9 d-3}
# familia 18-35
Tu hermano te pide trabajar con vos.
- Que me maneje los números | 40 | Resultó ordenado y desconfiado. {p60 c3} | Mezclaron familia y plata. Salió mal. {p-50 c-7}
- Le pago los estudios | Se recibió. Te mandó la foto con el título. {c8 p-12}
# familia
Se casa tu mejor amigo el mismo día del partido.
- Voy al partido y llego al vals | Bailaste con los botines en la mano. {c5}
- Pido el día | 45 | Te lo dieron. Fuiste testigo. {c9 d-2} | Te lo negaron y quedó la idea de que no estabas enfocado. {d-7}
# familia p>120
Podés comprarle la casa a tus viejos.
- La compro | Pusieron tu primera camiseta en el living. {c13 p-110 h3}
- Espero un año más | Te dijeron que no hacía falta. Hacía falta. {c-2}
# familia 23-41
Tu hija quiere entrar con vos a la cancha, pero le da miedo el ruido.
- Le tapo los oídos y entramos juntos | La foto del año. {h7 c8}
- Que mire desde la platea | Te saludó los noventa minutos. {c4}
# familia
Un tío que no veías hace diez años te pide plata para un negocio.
- Le presto | 20 | Te la devolvió con un cordero. {p5 c4} | Atiende el teléfono cada vez menos. {p-25 c-3}
- Le digo que no | Se ofendió. En Navidad se le pasó. {c1}
# familia 20-41
Se muere tu abuela, la que te llevaba a entrenar en colectivo.
- Juego con su nombre en la muñeca | Miraste para arriba en el primer minuto. La gente entendió. {h8 c-2}
- Me tomo unos días | Volviste cuando pudiste. {c5 l5}
# familia 18-30 X
Es tu primera Navidad lejos de casa.
- Traigo a toda la familia | Dieciséis personas y un solo baño. {c11 p-9}
- La paso con el plantel | Te enseñaron un brindis que no entendiste. {c4 d3}
# casa
Hace meses que dormís mal.
- Lo hablo con el psicólogo del club | Le pusiste nombre a lo que te pasaba. {c11}
- Ya se va a pasar | 30 | Se pasó. {c3} | No se pasó. {c-8 n-1}
# casa 20-41
Tenés un día libre.
- Pesca y teléfono apagado | No sacaste nada. Fue el mejor día del mes. {c7}
- Gimnasio | El cuerpo no pregunta qué día es. {f4 c-1}
- Siesta de cuatro horas | Te despertaste sin saber el año. {f3 c3}
# casa
Encontrás un perro en la puerta del predio.
- Me lo llevo | Le pusiste Granate. Te esperó en cada vuelta. {c9 h3}
- Lo adopta el club | Vive en la utilería y come mejor que vos. {c4 h2}
# casa 22-41 p>100
Te anotás en un curso de técnico.
- Lo hago los lunes | Empezaste a entender por qué te gritaban. {n4 c3}
- Lo dejo a la segunda clase | Mucho pizarrón. {c-1}
# casa 19-35
Te volvés fanático de los videojuegos. Duermen poco vos y la consola.
- Me pongo horario | Fallaste solo un par de veces. {c3 f1}
- Una partida más | 30 | Hiciste un amigo en Corea. {c4 f-3} | Te dormiste en la charla técnica. {d-8 f-4}
# casa p>300
Podés comprarte el auto de tus sueños.
- Lo compro | 50 | Lo cuidás más que a las rodillas. {p-160 c6} | Primer lavadero, primer rayón. Y una foto que cayó mal. {p-160 h-5}
- Sigo con el de siempre | En el estacionamiento no hay dónde ponerlo igual. {h4 c1}
# plata p>80
Un compañero te cuenta de una inversión que rinde el triple.
- Pongo todo | 12 | Contra todo pronóstico, salió. {p180} | Era demasiado bueno. {p-70 c-8}
- Pongo un poco | 25 | Te pagaste las vacaciones. {p12} | Perdiste poco y aprendiste mucho. {p-10 c-1}
- No entiendo, no entro | Te salvaste sin saberlo. {c3}
# plata p>200
Te ofrecen un terreno para hacer canchas de alquiler.
- Lo compro | 65 | Lleno todos los días desde las seis. {p150 c4} | Se inunda cuando llueve. Llueve seguido. {p-80}
- Prefiero no | Guardaste para más adelante. {p10}
# plata pj>25
Una marca de botines te ofrece contrato.
- Firmo con la que paga más | Son duros como madera. {p70 f-2}
- Firmo con la que me queda cómoda | Cobrás menos y no te enterás de que los tenés puestos. {p25 f3}
# plata pj>50 L
Se termina tu contrato y el club te ofrece menos de lo que esperabas.
- Firmo igual, por la camiseta | El anuncio explotó de corazones granates. {h12 p20}
- Pido un poco más | 55 | Llegaron a un acuerdo. {p110 h1} | Se estiró meses y jugaste poco. {h-7 l10}
# plata pj>50
Te invitan a una publicidad de yerba.
- Voy | Repetiste "qué rico" cuarenta veces. {p30 h2}
- Dono lo que me pagan al merendero | Volviste todos los meses. {h9 c6}
# plata
Hacés cuentas y no sabés en qué se fue la plata del año.
- Contrato una contadora | Encontró tres débitos que no eran tuyos. {p20 c3}
- El año que viene me ordeno | Lo mismo dijiste el anterior. {p-15}
# coima pj>35
Un desconocido te espera en el estacionamiento: 200 mil dólares por hacerte amonestar antes del minuto 20.
- Lo denuncio | Lo contaste ese mismo día. Fuiste a declarar y te aplaudieron. {h10 c6 d5}
- Le digo que no y me voy | No volviste a verlo. {c2}
- Agarro la plata | 50 | Nadie se enteró. Vos sí. {p200 c-12 tur1} | Había una cámara. Suspensión y vergüenza. {h-24 d-16 l45 c-10}
# coima pj>60 24-41
Última fecha. Alguien de otro club que se juega el descenso te ofrece un "incentivo" para que ganen.
- Lo rechazo y aviso al club | El presidente te llamó para agradecerte. {d8 h6}
- Lo acepto, total queremos ganar | 45 | Ganaron, cobraste y te quedó un gusto raro. {p60 c-7 tur1} | Salió en todos lados. {h-14 d-10 l20}
# coima DEF,ARQ pj>45
Un mensaje de un número desconocido: "Con que hoy les hagan dos goles, te arreglamos la vida".
- Lo muestro en el vestuario | Lo leyeron en voz alta y salieron a comerse la cancha. Terminó en cero. {h7 d9}
- Bloqueo el número | Jugaste mirando el teléfono de reojo. {c-3}
- Contesto que sí | 35 | No hizo falta nada: les hicieron dos igual. {p150 c-14 tur1} | Lo tenía la fiscalía. {h-28 d-20 l70 c-12}
# coima 19-41
Una página de apuestas te pide que publiques un código con descuento.
- No promociono apuestas | Te escribió una madre para darte las gracias. {h7 c4}
- Lo publico | 50 | Buena plata, muchos enojos. {p80 h-6} | Te lo hicieron borrar y pagaste una multa. {p-20 h-7 d-4}
# coima turbio
Se abre una investigación por apuestas y aparece tu nombre en un chat.
- Cuento toda la verdad | Te bajaron la sanción por colaborar. {l25 c8 h-6 d-4 tur-1}
- Niego todo | 40 | No pudieron probarlo. {c-6} | Había más chats. {l70 h-22 d-18 c-10 tur-1}
# coima pj>20
Un compañero te confiesa que apostó en un partido nuestro.
- Lo acompaño a contarlo | Fue difícil. Le salvaste la carrera. {c6 d4}
- Me callo | 50 | No pasó a mayores. {c-5} | Te preguntaron si sabías. Sabías. {d-9 h-5}
# coima 20-41
Un dirigente de otro club te ofrece plata por firmar en secreto, con tu contrato vigente.
- Le aviso a Lanús | Quedaste como un señor. {h8 d4}
- Firmo y me hago el distraído | 35 | Cobraste y después se cayó todo. {p90 c-5} | Se filtró la foto. {h-18 d-8 p90}
# cancha CAM pj>12 x2
Último minuto, empate, penal para nosotros. El encargado no quiere patear.
- Lo pateo al medio | 72 | El arquero se tiró. Gol y triunfo. {h8 g1 c4} | Se quedó parado. Qué bronca. {h-5 c-4}
- Lo pateo al ángulo | 62 | Imposible de atajar. {h11 g1 n1 c4} | Se fue por arriba. {h-5 c-4}
- Que lo patee otro | Lo metió un compañero. Festejaste igual. {d-2}
# cancha CAM pj>15
Hay tiro libre en la puerta del área y tres quieren pegarle.
- Lo pido yo | 40 | Pasó por arriba de la barrera y se clavó. {g1 h8 n1} | Pegó en la barrera. En la cara de uno. {c-2}
- Armo la jugada preparada | 50 | Salió como en la práctica. {a1 d7} | Nadie se acordaba de la jugada. {d-2}
# clasico CAM pj>10 L
Gol tuyo en el clásico. ¿Cómo lo festejás?
- Me saco la camiseta | Amarilla y foto para siempre. {h12 g1}
- Dedo a la boca, mirando a la visita | 60 | La gente lo pintó en una bandera. {h16 g1} | Te expulsaron y te dieron dos fechas. {h7 g1 l5 d-4}
- Abrazo con todos | El técnico lo puso de ejemplo. {h7 d5 g1}
# cancha CAM pj>40
Racha mala. La platea silba cada vez que la tocás.
- La pido más | 50 | La diste vuelta y terminaron aplaudiendo. {h9 n2 c5} | Erraste dos y te sacaron. {h-5 d-4 c-5}
- Juego simple | El tiempo acomodó las cosas. {n1 c1}
# cancha CAM pj>30
Partido de copa en la altura. Falta el aire y vamos empatando.
- Presiono igual | 45 | Forzaste el error y ganamos. {h9 n2} | Terminaste acalambrado. {f-5}
- Bajo un cambio | Empate y a casa. Buen negocio. {d4}
# cancha CAM pj>8
El árbitro te cobra una falta que no fue.
- Protesto | 25 | Se dio cuenta y compensó en la siguiente. {h2} | Amarilla. Era la quinta. {l3 d-3}
- Sigo jugando | Recuperaste la pelota a los diez segundos. {d3 n1}
# cancha CAM pj>20
Un rival se queda en el piso y tenés la pelota para seguir.
- La tiro afuera | Te aplaudieron las dos tribunas. {h5 c4}
- Sigo la jugada | 55 | Gol. El otro se levantó corriendo. {a1 h1 c-2} | Se armó una pelea de veinte personas. {l4 d-3}
# cancha CAM pj>5
El defensor rival te habla todo el partido.
- Me río | Se volvió loco solo. Lo echaron a los setenta. {c5 d3}
- Le contesto | 35 | Lo dejaste callado delante de todos. {h4} | Te sacó del partido. {c-5 n-1}
# cancha CAM pj>25
Nos quedamos con diez a los veinte minutos.
- Corro por dos | 60 | Sacaron un empate que valió como un triunfo. {h8 d7 f-4} | Llegaste muerto y perdimos sobre la hora. {f-6}
- Ordeno al equipo | Dos líneas de cuatro y a sufrir. Salió bien. {d8 n1}
# cancha CAM pj>10
Entrás a los 75 con el partido trabado.
- Voy a todas | 50 | Cambiaste el partido en quince minutos. {h6 a1 d6} | Amarilla y poco más. {d-1}
- Cuido la pelota | El técnico te levantó el pulgar. {d5}
# cancha CAM
Llueve tanto que la pelota no rueda.
- La levanto y juego largo | De un pelotazo tuyo salió el gol. {a1 d3}
- Insisto por abajo | 30 | Hiciste un caño en un charco. {h7} | Se te quedó en el agua y salió la contra. {d-4}
# clasico pj>20 L
Semana de clásico. Un hincha te pide que prometas un triunfo.
- Lo prometo | 50 | Ganamos. Te llevaron en andas. {h14 c4} | Perdimos. Te lo recordaron con creatividad. {h-10 c-4}
- Prometo dejar todo | Eso siempre se puede cumplir. {h4}
# cancha pj>90 x2
Final. En la charla técnica todos te miran a vos.
- Hablo yo | 65 | Salieron a comerse la cancha. {d4 h4 t12} | Se te quebró la voz. Valió igual. {h4 t3}
- Pongo un audio de las familias | No quedó nadie sin llorar. {d5 t7}
# cancha CAM pj>15
Vas ganando y faltan cinco. ¿Banderín del córner o segundo gol?
- Banderín | Te pegaron cuatro patadas y ganamos. {d6 f-1}
- Voy a buscar el segundo | 40 | Lo hiciste. {g1 h7} | Contra, empate y charla larga. {d-9 h-4}
# hinchada pj>20
Un nene te reconoce en el barrio y te pide los botines.
- Se los doy | Volviste a tu casa en medias. La foto dio la vuelta. {h8 c4}
- Le firmo la remera | No se la sacó por una semana. {h4 c2}
# hinchada h>65 pj>140 L
Los hinchas juntan plata para pintarte en un mural cerca de la cancha.
- Voy a pintar con ellos | Quedaste lleno de pintura granate. {h11 c7}
- Les mando una camiseta firmada | La enmarcaron al lado del mural. {h6}
# hinchada pj>25 L
Una peña del interior te invita a su asado, a 500 kilómetros.
- Voy manejando | Llegaste al postre. No te dejaron ir hasta las seis. {h8 c5 f-1}
- Mando un video | Lo pasaron en la pantalla del salón. {h3}
# hinchada L
Una jubilada te espera todos los jueves en la puerta del predio con una torta.
- Bajo a charlar siempre | Se llama Elsa. Vio jugar a todos. {h5 c7}
- Bajo la ventanilla y agradezco | La torta era de ricota. {h2 c2 f-1}
# hinchada pj>40 L
Un grupo te increpa a la salida después de tres derrotas.
- Bajo y hablo | 60 | Terminaron dándose la mano. {h9} | Se puso feo. Te sacó la seguridad. {c-7}
- Salgo por la otra puerta | Lo filmaron. {h-6}
# hinchada pj>60 L
Te piden que tu camiseta se sortee para el club del barrio.
- Dono dos | Con la rifa pintaron los vestuarios. {h7 c4}
- Dono una y voy al sorteo | Terminaste atajando penales con los chicos. {h9 c5}
# hinchada L pj>15
La hinchada te hace una canción y rima mal.
- La canto en la cancha | Ahora la cantan hasta los rivales. {h9 c3}
- Pido que cambien la rima | 50 | Quedó peor, pero la escribieron con vos. {h6} | Te hicieron otra, más mala. {h-1 c2}
# hinchada pj>70 L
Las inferiores juegan una final un domingo a la mañana. Vos jugaste el sábado.
- Voy igual | Los pibes te vieron y ganaron. {h7 c4 f-1}
- Les mando un audio | Lo escucharon en ronda. {h4}
# hinchada L pj>80
Te piden que hables con los pibes de las inferiores.
- Voy todas las semanas | Te tienen de póster. {h7 d3 c3 f-1}
- Voy una vez | Se sacaron fotos y listo. {h3}
# prensa pj>40
Una frase tuya se hace viral, sacada de contexto.
- Aclaro en un video | 60 | Quedó como una anécdota. {h4} | Lo empeoraste. {h-6 c-3}
- Dejo que pase | A los tres días hablaban de otra cosa. {h-1 c1}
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
# redes pj>10
Un hincha te insulta en cada foto.
- Lo invito a un entrenamiento | Resultó un tipo macanudo. Hoy te defiende. {h7 c5}
- Lo bloqueo | Se abrió otra cuenta. {c-1}
- Le contesto | 25 | La respuesta fue tan buena que la imprimieron en remeras. {h9} | Fue nota en seis portales. {h-7 c-4}
# redes pj>20
Circula que te vas a otro club. Es mentira.
- Subo una foto con la camiseta | Clarito. {h7}
- Dejo la duda | 45 | Te mejoraron el contrato. {p60} | Se enojaron todos, incluido el técnico. {h-7 d-4}
# prensa pj>60
Un canal quiere hacer un documental de tu vida.
- Acepto | Tu vieja se robó todas las escenas. {p40 h6 c3}
- Todavía no hice nada | Humilde. Te llamaron de nuevo al año. {h4}
# redes 18-30
Te hacen un meme con una caída ridícula.
- Lo publico yo | Ganaste diez mil seguidores y un apodo. {h6 c3}
- Pido que lo bajen | Lo vieron el triple. {h-3 c-3}
# prensa pj>30
Te dan el premio al mejor de la fecha y una heladera chica.
- Se la doy al utilero | Tiene la gaseosa más fría del predio. {d4 c4}
- Me la llevo | Entran justo dos milanesas. {c2}
# medico 19-41 x2
Sentís una molestia en la rodilla y el sábado hay partido.
- Juego infiltrado | 40 | Aguantaste los noventa. El vestuario te respeta. {d8 h4 f-4} | Se rompió. Varios meses afuera. {f-12 l50 n-2 c-6}
- Aviso y paro | Tres semanas y a otra cosa. {l10 d-2}
# medico
Golpe en la cabeza a los treinta minutos. Decís que estás bien.
- Salgo igual, por las dudas | El médico te abrazó. {f3 c2 l3}
- Sigo | 45 | No pasó nada. {h3} | No te acordás del segundo tiempo. {f-7 l12 c-4}
# medico 22-41
El médico propone operarte del tobillo que te molesta hace un año.
- Me opero ahora | Dos meses y tobillo nuevo. {l22 f9}
- Espero al receso | 55 | Llegaste. {f5} | No llegaste. {f-7 l25}
# medico 20-41
Un kinesiólogo del barrio jura que te cura con las manos.
- Pruebo | 45 | No sabés qué hizo, pero funcionó. {f7} | No sabés qué hizo, y ahora te duele el otro lado. {f-6}
- Con el del club estoy bien | Más lento y más seguro. {f3}
# medico
Gripe fuerte la noche anterior.
- Juego con fiebre | 35 | Quedó como anécdota heroica. {h7 f-3} | Contagiaste a medio equipo. {d-7 f-4}
- Aviso y me quedo en la cama | Sopa y cuatro partidos por la tele. {f2}
# medico 21-41
Te desgarraste y querés volver antes.
- Respeto los tiempos | Volviste entero. {f4 c-1}
- Vuelvo una semana antes | 40 | Volviste y ganamos. {h6 d3} | Te desgarraste arriba del desgarro. {l25 f-6 c-5}
# medico 18-41
Un suplemento que tomaste no figura en la lista permitida.
- Lo dejo y aviso al médico | Era inofensivo, pero hiciste bien. {d3 c1}
- Me hago el tonto | 60 | No pasó nada. {c-4} | Saltó en el control. {l40 h-9 d-8}
# medico 24-41
Te proponen yoga para las lesiones.
- Voy dos veces por semana | Ya te tocás la punta de los pies. {f7 c3}
- Eso no es para mí | Tu isquiotibial opinó distinto. {f-3}
# medico
Se te parte un diente en una pelota dividida.
- Lo busco en el pasto y sigo | Lo encontró el árbitro. {h8 f-1}
- Salgo a que me vean | Quedó mejor que antes. {c1 p-1}
# grande 30-41
Pasaste los treinta. La nutricionista te arma un plan en serio.
- Lo sigo al pie de la letra | Te sentís de 25. {f9}
- El asado no se negocia | El vestuario te banca, la balanza no. {f-4 c4}
# grande 30-41 x2
Un pibe de 19 juega en tu puesto y la rompe.
- Le enseño todo | Se lo ganó, y lo dice en cada nota. {h7 d5 c4 l8}
- Le peleo cada minuto | 50 | Te mantuvo joven. {n3 f2 d3} | Te ganó el puesto. {d-8 l18}
# grande CAM 31-41
El técnico quiere cuidarte y ponerte media hora por partido.
- Acepto | Rendís más en treinta que otros en noventa. {f6 d6 l12}
- Quiero jugar siempre | 45 | Le demostraste que podés. {d5 h4} | El cuerpo pasó la factura. {f-7 l12}
# grande 31-41
Te cuesta recuperarte. Te recomiendan bañarte en hielo.
- Todos los días | Gritás menos que el primer mes. {f7}
- Prefiero agua caliente | Es más lindo. No sirve. {c4 f-1}
# grande 32-41 pj>100 L
La dirigencia te pregunta si querés trabajar en el club cuando dejes.
- Sí, en inferiores | Ya tenés silbato con tu nombre. {c8 h4}
- Todavía soy jugador | Lo dijiste con una sonrisa. {n1 c2}
# grande 30-41
Un compañero de 20 te dice "señor".
- Lo corro por toda la cancha | Lo alcanzaste. {f3 c5}
- Le cuento cómo era antes | Se durmió, pero con respeto. {c3 d2}
# grande CAM 31-41
En los videos se ve que llegás medio metro tarde.
- Me paro mejor | Corrés menos y llegás antes. {n4}
- Entreno velocidad | 40 | Recuperaste ese medio metro. {n3 f3} | Se quejó el gemelo. {f-5 l10}
# grande 33-41 L
Vas camino a tu última temporada fuerte y el club te hace un homenaje.
- Invito a los que me hicieron el camino | Había tres generaciones en la cancha. {h9 c9}
- Pido que sea simple | Una plaqueta y un abrazo largo. {h5 c6}
# arquero ARQ pj>8 x2
Definición por penales. Quinto tiro del rival: si lo atajás, pasamos.
- Me tiro a la derecha | 42 | ¡Lo sacaste! Te llevaron en andas. {h13 n2 c5} | Fue al otro lado. Nadie te reprocha nada. {c-2}
- Espero hasta el final | 44 | Aguantaste y lo tapaste con el pie. {h13 n2 c5} | Pateó al ángulo. {c-2}
# arquero ARQ
Centro pasado con mucha gente en el área.
- Salgo a buscarlo con los puños | 60 | La sacaste hasta la mitad de la cancha. {n3 d5} | Le erraste y fue gol. {h-6 c-4}
- Me quedo en la línea | 55 | Te cabeceó al cuerpo. {d2} | Cabeceó cómodo. {d-5}
# arquero ARQ
El técnico te pide salir jugando desde el área, aunque presionen.
- Salgo jugando | 60 | Te animaste y el equipo creció. {n5 d6} | La perdiste en el área. Gol. {h-7 c-4 d1}
- Pelotazo cuando hace falta | La tribuna, tranquila. {h3 d-3}
# arquero ARQ pj>5
Se te escurre una pelota fácil y es gol.
- Pido la siguiente enseguida | Atajaste tres más. La gente te aplaudió. {c6 h4}
- Me quedo pensando en eso | Lo soñaste una semana. {c-7}
# arquero ARQ
Mano a mano con el delantero desde la mitad de la cancha.
- Salgo a achicarle | 55 | Le tapaste todo el arco. {h7 n2} | Te la picó. {h-3}
- Lo espero | 45 | Dudó y le ganaste. {n2 d3} | Definió tranquilo. {d-2}
- Me la juego con los pies fuera del área | 40 | Se la sacaste como un defensor. {h9 n2} | Roja directa. {l5 d-6}
# arquero ARQ
El preparador de arqueros te propone cien pelotas de media distancia después de cada práctica.
- Las cien | Dormís con los guantes marcados. {n5 f-2}
- Cincuenta y estiro | Menos pelotas, mejores manos. {n3 f1}
# arquero ARQ pj>15
Minuto 94, perdemos por uno, córner para nosotros.
- Voy a cabecear | 12 | ¡GOL DEL ARQUERO! Lo van a contar tus nietos. {g1 h20 c10} | Contra y otro gol, con el arco vacío. {h-2 c-2}
- Me quedo | El córner no salió. Nunca vas a saber. {c-1}
# arquero ARQ
Traen otro arquero, con más nombre que vos.
- Entreno con él como un hermano | Aprendiste y no perdiste el arco. {n4 d4 c3}
- Le hago la guerra | 45 | Te quedaste con el puesto. {d6} | El técnico se cansó de los dos. {d-9}
# arquero ARQ pj>10
El sol te da de frente todo el primer tiempo.
- Pido una gorra | Atajaste como en los años 60. {h4 n1}
- Me la banco | 55 | Zafaste. {d1} | Una pasó entre tus manos y el sol. {c-4 h-2}
# arquero ARQ pj>20
Estudiás los penales del rival en video toda la noche.
- Me escribo todo en la botella | 60 | Coincidió tres de tres. {h9 n2} | Cambiaron todos los pateadores. {c-1}
- Confío en el instinto | 45 | Volaste al lado justo. {h6} | Volaste al lado contrario. {c-2}
# arquero ARQ
Los guantes nuevos vinieron con otra textura.
- Los uso igual | 50 | Se te pegan todas. {n3} | Se te escapan todas. {n-1 c-3}
- Vuelvo a los rotos de siempre | Con cinta y todo, no fallan. {c3}
# arquero ARQ pj>30
Llevás 500 minutos sin recibir goles.
- No miro el número | Llegaste a los 700. {h9 c4}
- Lo celebro en redes | 35 | Te bancaste la presión. {h7} | Gol a los cuatro minutos del partido siguiente. {c-4 h-1}
# arquero ARQ
Un defensor tuyo te pide que no le grites tanto.
- Lo hablo y bajo el tono | Ahora se entienden con la mirada. {d5 n1}
- Es por su bien | 50 | Le sirvió. {n1} | Dejó de darte pases. {d-4}
# arquero ARQ pj>12
Te tiran un encendedor desde la tribuna visitante.
- Se lo doy al árbitro | Pararon el partido cinco minutos y te calmaste. {c2}
- Lo guardo de recuerdo | Lo usás para la parrilla. {h5 c3}
# arquero ARQ 28-41
Te piden que entrenes a los arqueros de la Novena.
- Los martes | Uno ya sale mejor que vos en los centros. {c6 h4}
- Cuando me retire | Te lo van a volver a pedir. {c1}
# arquero ARQ
Pelota atrás de un compañero. ¿La agarro con la mano?
- La reviento | Fea, pero segura. {d2}
- La agarro, no fue a propósito | 35 | El árbitro opinó lo mismo. {c2} | Indirecto en el área y gol. {d-6 h-4}
# arquero ARQ pj>25
El delantero rival te pisa la mano a propósito.
- Me levanto y sigo | Le atajaste dos después. {h6 c4}
- Lo encaro | 30 | Se achicó. {h5} | Roja para los dos. {l6 d-4}
# arquero ARQ
Pasás diez partidos en el banco.
- Aliento desde afuera como loco | Cuando te tocó, el plantel jugó para vos. {d7 c3}
- Pido una charla | 50 | Te prometió la copa y cumplió. {d5} | Te prometió la copa y no cumplió. {c-5}
# arquero ARQ pj>40
Atajaste un penal y el árbitro lo hace patear de nuevo por adelantarte.
- Me tiro al mismo lado | 38 | ¡La atajaste dos veces! {h15 n2} | Cambió el palo. {c-2}
- Me tiro al otro | 38 | ¡La atajaste dos veces! {h15 n2} | Repitió el palo. {c-2}
# defensa DEF x2
El delantero rival se te va solo. Sos el último.
- Lo bajo | Roja, pero el resultado se mantuvo. {h5 d1 l4}
- Aguanto y le cierro el arco | 50 | Se la sacaste limpia. Ovación. {h8 n3} | Te gambeteó y fue gol. {h-5 c-3}
# defensa DEF
El técnico quiere que salgas jugando entre dos rivales.
- Me animo | 60 | Rompiste la primera línea. {n4 d6} | La perdiste y casi nos cuesta el partido. {h-5}
- La reviento a la tribuna | Aplausos y una pelota menos. {h4 d-3}
# defensa DEF
Te toca marcar al goleador del campeonato.
- Encima todo el partido | 55 | No la tocó. {n4 h7} | Hizo uno y te sacó una amarilla. {d-3}
- En zona y con ayuda | Se aburrió. {d6 n1}
# defensa DEF
Córner a favor en el minuto 88.
- Voy a cabecear | 35 | Frentazo y gol. {g1 h10} | Volviste corriendo sesenta metros. {f-2}
- Me quedo cuidando | Cortaste la contra. {d5}
# defensa DEF pj>8
Hacés un gol en contra.
- Pido la pelota y sigo | A los veinte minutos empatamos con un pase tuyo. {c6 a1}
- Me hundo | Te sacaron en el entretiempo. {c-8 d-3}
# defensa DEF
Tu compañero de zaga es bueno, pero no habla.
- Hablo yo por los dos | Quedaste ronco y salieron ordenados. {d6 n2}
- Inventamos señas | 60 | Se entienden mejor que muchos matrimonios. {n4} | Confundieron "salí" con "quedate". {d-4}
# defensa DEF
Tirás el fuera de juego y uno no sale.
- Le grito delante de todos | 35 | No falló más. {d2} | Se enojó y falló dos más. {c-3 d-3}
- Lo corrijo en el entretiempo | Funcionó todo el segundo tiempo. {d6}
# defensa DEF pj>15
Te piden marcar en zona en las pelotas paradas y no te gusta.
- Lo hago como me piden | Tres partidos sin recibir goles de arriba. {d7}
- Sigo a mi hombre igual | 40 | Le ganaste siempre. {n2 h2} | Te lo marcaron en el video, delante de todos. {d-8}
# defensa DEF
Delantero chiquito y rapidísimo. Te está volviendo loco.
- Le doy un metro | Le sacaste la velocidad. {n4 d3}
- Lo raspo temprano | 50 | Se corrió a la otra banda. {d3 h3} | Amarilla al minuto seis y a sufrir. {c-4}
# defensa DEF pj>20
Rechazo en la línea con el arquero vencido.
- Con la cabeza | Te dejó mareado y feliz. {h9 f-2}
- Con el pecho | Dijeron que fue mano. No fue. {h7}
# defensa DEF 24-41 pj>60
Te piden que seas el que ordena la última línea.
- Me hago cargo | La mejor defensa del campeonato. {n4 d8 c-1}
- Prefiero concentrarme en lo mío | Jugaste bien, solo. {n1}
# defensa DEF
Penal para ellos por un agarrón tuyo que nadie vio, salvo la cámara.
- Lo reconozco | El árbitro te ahorró la amarilla. {c2}
- Juro que no lo toqué | La repetición salió en pantalla gigante. {h-2 c-2}
# defensa DEF
Un pase largo tuyo puede dejar solo al delantero.
- Lo tiro | 45 | Cuarenta metros, al pie. Gol. {a1 h6 n2} | Se fue al lateral. {d-1}
- Juego corto | Pase número 80, sin errores. {d3}
# defensa DEF pj>25
Te expulsaron por doble amarilla en una jugada tonta.
- Pido disculpas al plantel | Invitaste el asado. Cuenta saldada. {d4 c2 l3 p-1}
- Digo que fue injusto | Nadie te lo discutió. Nadie te creyó. {l3 d-4}
# defensa DEF
El lateral de tu lado sube y no vuelve.
- Le cubro la espalda siempre | Te agradeció con dos asistencias y un asado. {d5 f-3 n1}
- Le digo que vuelva | 65 | Se turnan. {d4 n1} | Dejó de subir y dejó de volver. {c-2}
# defensa DEF pj>35
Cabeza vendada y cuatro puntos. ¿Seguís?
- Sigo | La venda quedó en el museo de tu casa. {h11 f-3}
- Salgo | Entró otro y cumplió. {f2}
# medio MED x2
Tenés pase corto seguro o uno filtrado entre tres.
- El filtrado | 48 | Dejaste solo al nueve. {a1 h6 n2} | Interceptado. Corriste para atrás. {f-1 d-2}
- El corto | La pelota siguió siendo nuestra. {d4}
# medio MED
El rival te pone una marca personal que te sigue hasta el baño.
- Me lo llevo lejos y dejo el hueco | Un compañero entró solo por ahí. {d7 n2}
- Le gano igual | 45 | Lo dejaste sentado tres veces. {h8 n2} | Tocaste la pelota nueve veces. {c-3}
# medio MED
Hay que elegir: correr para atrás o quedarte para la contra.
- Vuelvo | Quite en el área propia. {d7 f-2}
- Me quedo | 40 | Contra perfecta. {a1 h4} | Faltaste justo donde hacías falta. {d-7}
# medio MED pj>10
El técnico te pide que seas el que ordena todo.
- Agarro el equipo | 60 | Todo pasó por vos. {n5 d6} | Te quedó grande por ahora. {c-4}
- Voy de a poco | Creciste sin que se note. {n2}
# medio MED
Te dejan pegarle de lejos toda la tarde.
- Le pego a la primera | 30 | Al ángulo, de treinta metros. {g1 h10} | Se la llevó una señora de la platea alta. {h1}
- Amago y toco | Se abrió la defensa. {n2 a1}
# medio MED pj>20
Hacés un caño en la mitad de la cancha.
- Hago otro | 45 | La tribuna se paró. {h10} | Te sacaron la pelota y una costilla. {f-3 d-4}
- Toco y sigo | El primero alcanzaba. {h5 d2}
# medio MED
Cuatro amarillas. Si te ponen la quinta te perdés el clásico.
- Juego sin meter la pierna | 70 | Llegaste limpio. {d2} | Te amonestaron por demorar un lateral. {l3 h-4}
- Juego como siempre | 50 | Ni una falta. {n2 d4} | Quinta, a los doce minutos. {l3 h-3}
# medio MED
Tu compañero del medio se lesiona y entra un debutante.
- Le hablo todo el partido | Terminó siendo la figura. {d7 c3}
- Corro por los dos | Doce kilómetros. Te sacaste los botines con ayuda. {f-4 h5}
# medio MED pj>30
El rival te regala la mitad de la cancha y espera atrás.
- Paciencia y toque | Al minuto 80 apareció el hueco. {d5 n2}
- Pelotazos al área | 35 | Uno entró. {a1} | El técnico se tapó la cara. {d-5}
# medio MED
Te piden que patees los córners.
- Practico cien por semana | Tres goles salieron de ahí. {a2 n2}
- Los pateo y listo | 40 | Uno se metió solo, olímpico. {g1 h12} | No pasaron el primer palo. {h-3}
# medio MED pj>12
Falta táctica en la mitad: amarilla segura o dejarlos ir.
- La hago | El técnico te guiñó un ojo. {d5}
- Los corro limpio | 45 | Se la robaste a los treinta metros. {h6 n2} | No llegaste y fue gol. {d-4}
# medio MED 22-41 pj>50
Tu socio de siempre en el medio se va a otro club.
- Armo sociedad con el nuevo | En cinco partidos parecían hermanos. {n2 d4}
- Lo extraño en cada pase | La buscabas donde él ya no estaba. {c-5}
# medio MED
Pisás la pelota y el rival pasa de largo. Quedás solo, a 25 metros.
- Remato | 38 | Pegó en el palo y entró. {g1 h8} | Pegó en el palo y salió. {h2 c-1}
- Busco el pase | El nueve la empujó. {a1 d4}
# medio MED pj>40
Un técnico rival te dice en el túnel que sos el mejor de la liga.
- Le agradezco | Dormiste contento. {c6}
- Se lo cuento a mi representante | A la semana llamaron de tres clubes. {p20 c2}
# ataque DEL x2
Mano a mano con el arquero, y un compañero solo al lado.
- Defino yo | 55 | Golazo. {h6 g1 n1} | La tapó. Tu compañero todavía te la está pidiendo. {d-4 h-3}
- Se la doy | La empujó y te señaló a vos. {a1 d6 h2}
# ataque DEL pj>10
Ocho partidos sin hacer goles.
- Me quedo pateando hasta que se apagan las luces | Volvió el gol, de rebote y con la rodilla. {g1 c5 n2}
- Digo que no me preocupa | 40 | De verdad no te preocupaba. {c3} | Te preocupaba. {c-7}
# ataque DEL
El técnico te pide presionar al central rival todo el partido.
- A morir | 60 | Le robaste una y fue gol. {g1 d8 f-3} | Llegaste sin piernas al área. {f-4 d3}
- Elijo cuándo | Le robaste dos salidas. {n2 d3}
# ataque DEL
Rebote en el área, de espaldas al arco.
- Chilena | 18 | Se paró hasta el árbitro. {g1 h18 n1} | Caíste mal, con mucho estilo. {f-3 h3}
- Giro y remate | 45 | Adentro. {g1 h4} | Al cuerpo del arquero. {c-1}
- La bajo para el que viene | Gol y abrazo. {a1 d3}
# ataque DEL
Te ponen de extremo y vos te sentís nueve, o al revés.
- Pruebo un mes | 60 | Ahora podés jugar en los dos lugares. {n4 d6} | Un mes largo. {c-3 d2}
- Le explico dónde le sirvo más | 45 | Te dio la razón con el equipo. {d5 n1} | Te dio la razón y te puso en el banco. {d-6}
# ataque DEL pj>20
Hacés un gol contra el club que te dejó libre de chico.
- Lo grito con todo | Doce años guardado. {g1 h6 c6}
- No lo festejo | Se dieron cuenta igual. {g1 h3 c3}
# ataque DEL
El defensor te agarra de la camiseta en cada córner.
- Le aviso al árbitro | 55 | Penal en la siguiente. {g1 h3} | "Juegue, juegue." {c-1}
- Lo agarro yo primero | 40 | Se desconcentró y cabeceaste solo. {g1} | Te cobraron a vos. {d-2}
# ataque DEL
Gambeteaste a dos y queda el tercero.
- Voy por el tercero | 42 | Y por el arquero también. {g1 h12 n2} | Te la sacó el cuarto. {d-2}
- Centro atrás | Gol de los que se festejan entre dos. {a1 d3}
# ataque DEL pj>15
Tenés dos goles y hay penal. El encargado te mira.
- Me lo quedo: es el tercero | 70 | Pelota a tu casa. {g1 h8 c5} | Dos goles y un penal errado. Se habló de lo tercero. {h-3 c-4}
- Que lo patee él | Lo metió y te lo dedicó. {d5 h3}
# ataque DEL
El arquero sale mal y queda el arco vacío desde treinta metros.
- Le pego de emboquillada | 48 | Entró picando. {g1 h9} | Entró en la tribuna. {h-2}
- Avanzo un poco más | 60 | Llegaste antes que todos. {g1 h3} | Llegó un defensor antes. {c-3}
# ataque DEL pj>25
Llega un delantero más caro que vos.
- Nos asociamos | Veintitantos goles entre los dos. {a2 d6 c3}
- A ver quién juega | 45 | Vos. {n3 d5} | Él. {d-7 c-3 l10}
# ataque DEL
El asistente te levantó el banderín cinco veces.
- Arranco medio paso después | A la sexta, gol. {g1 n2}
- Le discuto cada una | Amarilla y seis fuera de juego. {c-3}
# ataque DEL
Penal que te hacen y te duele de verdad.
- Lo pateo igual | 58 | Rengo y goleador. {g1 h9} | Lo pateaste como estabas: rengo. {c-3}
- Que lo patee otro | Lo miraste desde el piso, adentro. {d2}
# ataque DEL pj>30
Un gol tuyo es candidato al mejor del año.
- Hago campaña | 50 | Ganaste. Hay un trofeo raro en tu living. {h8 p10} | Ganó un arquero, de chilena. {c1}
- Que hablen los videos | Salió segundo. Para tu viejo salió primero. {h5}
# ataque DEL 29-41
Ya no ganás en velocidad.
- Aprendo a jugar de espaldas | Te alargó la carrera. {n4}
- Pido que me la tiren larga igual | 30 | Una sí. {g1} | Las otras cuarenta, no. {n-2 d-3}
# afuera I 18-33
El primer mes no entendés nada de lo que dice el técnico.
- Clases todos los días | A los tres meses ya discutías en su idioma. {c6 d6}
- Me manejo por señas | 40 | El fútbol se entiende igual. {n2} | Te gritó "derecha" y fuiste a la izquierda. {d-6}
# afuera EUR
Hace doce grados bajo cero y hay entrenamiento.
- Tres camisetas y a correr | Te sangró la nariz y no dijiste nada. {f4 d4}
- Pregunto si es en serio | Era en serio. {d-1 c1}
# afuera EUR
En el vestuario te piden un asado argentino.
- Lo hago en el balcón | Vinieron los bomberos y se quedaron a comer. {c8 d5}
- Compro empanadas congeladas | Mejor no hablar del tema. {c-1}
# afuera EUR
Encontrás mate en un negocio a treinta kilómetros.
- Compro diez kilos | Convertiste a medio plantel. {c7 d2}
- Me hago del café | Sos otro. No sabés si mejor. {c-2 f1}
# afuera X
Te comparan todo el tiempo con el argentino que jugó antes en tu lugar.
- Lo llamo | Te contó dónde comer y a quién no hacerle caso. {c6 n1}
- Juego a mi manera | 55 | Ahora comparan a los otros con vos. {h8 n3} | La comparación siguió. {c-4}
# afuera EUR
Lanús sale campeón y estás del otro lado del mundo.
- Me desvelo para verlo | Gritaste solo a las cinco de la mañana. Se quejó el edificio entero. {c6 f-1}
- Miro el resumen | No es lo mismo. {c-2}
# afuera F pj>60
El hincha local te pide que beses el escudo.
- Señalo el corazón y sonrío | Quedaste bien con todos. {h3 c2}
- Lo beso | 40 | Se volvieron locos. {h6} | En Lanús también lo vieron. {h-4 c-2}
# afuera X
Te ofrecen la ciudadanía.
- La saco | Tardó dos años y once formularios. {p30 c1}
- Más adelante | La fila era larga. {c1}
# afuera X 19-33
Te sentís solo. Los domingos a la tarde son lo peor.
- Llamo a casa todos los días | Tu vieja ya te cuenta los capítulos de la novela. {c6}
- Armo un equipo de truco con otros argentinos | Son ocho, y uno es uruguayo. {c9}
- Me la banco | 35 | Te hiciste más duro. {c2 n2} | Te pesó en la cancha. {c-8 n-1}
# afuera X
Un compañero te dice algo feo por ser de otro país.
- Lo hablo con el capitán | Pidió disculpas delante de todos. {c5 d3}
- Lo arreglo en la práctica, con la pelota | Le ganaste todas. {n2 h2 c2}
# afuera EUR
Te hacen jugar en una cancha sintética helada.
- Me cuido | 65 | Saliste entero. {f2} | Igual se resintió la rodilla. {f-4 l6}
- A fondo | 50 | Fuiste la figura. {h7 n2} | Esguince. {l14 f-4}
# afuera X
La prensa local te apoda "El Granate".
- Me lo tatúo | En Lanús hicieron una bandera con la foto. {h9 c2}
- Digo que me gusta | Ahora está en tu camiseta de entrenamiento. {h5}
# afuera F 28-41
Un amigo del club te cuenta que en Lanús preguntan por vos.
- Le digo que ya voy a volver | Se lo contó a uno. Lo supo toda la ciudad. {h7}
- Le digo que estoy bien acá | Era verdad a medias. {c-2}
# vestuario pj>18
Te piden que hagas de árbitro en el picado del cuerpo técnico.
- Cobro todo contra el técnico | 60 | Se rió. Eso creés. {c4} | No se rió. {d-5}
- Juego limpio | Nadie protestó. Raro. {d3}
# entrena CAM
Te proponen aprender a pegarle con la otra pierna.
- Media hora por día | A fin de año el rival ya no sabe para dónde marcarte. {n5}
- Con esta me alcanza | Te alcanzó. Casi siempre. {c1}
# vestuario pj>25
Un compañero nuevo no se integra.
- Lo invito a casa | Cocina bárbaro. {c4 d3}
- Ya se va a soltar | Se soltó en agosto. {c0}
# entrena L
Sacan el césped y entrenan dos meses en otra cancha.
- Me organizo para ir con tres compañeros | El auto se volvió el mejor vestuario. {c5}
- Voy solo y llego antes | Ganaste una hora de gimnasio. {f4}
# entrena 17-20
Te citan a la selección juvenil y el club tiene un partido importante. Es la misma fecha.
- La selección | 60 | Volviste con otra cabeza. {n4 c4 d-2} | No jugaste ni un minuto. {c-3 d-3}
- Me quedo con el club | El técnico no se lo olvidó. {d8}
# casa 20-38
Un documental te deja pensando y querés hacerte vegetariano.
- Lo intento con la nutricionista | Bajó la inflamación y subió la risa del asador. {f6}
- Lo intento solo | 35 | Ordenaste la comida como nunca. {f4} | Te mareaste en la entrada en calor. {f-5}
# vestuario CAM
Hay que elegir la música del vestuario.
- Cumbia | Hasta el médico movió la cabeza. {c4 d1}
- Rock nacional | Los más grandes te adoptaron. {c4}
- Lo que diga el arquero | Error. Pero unió al grupo en su contra. {c3}
# viaje
Vuelo demorado nueve horas y partido al otro día.
- Duermo en el piso del aeropuerto | Hay una foto. Es póster. {h4 f-3}
- Organizo un campeonato de tejo con monedas | Ganó el preparador físico. {c6}
# viaje pj>10
Partido de copa en un país donde no conocés a nadie. Hay cuatrocientos hinchas nuestros.
- Me acerco a saludarlos antes | Uno viajó 50 horas en micro. {h9 c4}
- Los saludo al final | Con el resultado puesto, fue una fiesta. {h6}
# viaje
Se perdieron las valijas y no están los botines.
- Pido prestados, un número más grandes | 50 | Metiste un pase de cuarenta metros. {c3 h3} | Ampollas en los dos talones. {f-3}
- Compro unos a último momento | Eran de otro color. Quedaron para siempre. {p-1 c3}
# entrena pj>30
Un rayo cae cerca y suspenden la práctica.
- Mates en el gimnasio | Se contaron cosas que no se habían contado. {c5 d2}
- Me voy a casa | Por fin arreglaste la canilla. {c2}
# prensa pj>20 L
Te preguntan si el equipo pelea el campeonato.
- Sí, vamos por todo | 40 | Se la creyeron todos. {h6 c3 t3} | Perdimos los tres siguientes. {h-5}
- Partido a partido | Título de siempre, cero problemas. {d2}
# hinchada pj>35 L
Se inundó un barrio cerca del estadio.
- Cargo bolsas de arena con los vecinos | Nadie te pidió una foto. Todos te dieron la mano. {h9 c6 f-1}
- Junto donaciones con el plantel | Tres camiones llenos. {h8 c4 p-5}
# familia 24-41
Te preguntan en la escuela de tu hijo de qué trabajás.
- Les hago una clase de educación física | Terminaste atajando con las rodillas verdes. {c7 h2}
- Les cuento cómo se entrena | Uno preguntó cuánto ganás. Era la maestra. {c5}
# casa 18-41
Te olvidaste el aniversario.
- Flores y la verdad | La verdad pesó más que las flores. {c4 p-1}
- Digo que era sorpresa y organizo algo en una hora | 45 | Fue el mejor aniversario. {c7} | No te creyó nadie. {c-4}
# noche 18-26 L
Un compañero te propone ir a comer a las dos de la mañana.
- Voy | 50 | Hamburguesa, risas y a dormir. {c4 f-1} | Te cruzaste con el ayudante de campo. {d-8}
- Duermo | Soñaste con la hamburguesa. {f3}
# entrena CAM 19-33
Te dicen que con tres kilos más de músculo ganás todos los duelos.
- Los gano en el gimnasio | 60 | Ya no te mueve nadie. {n4 f3} | Quedaste pesado. {n-2 f-2}
- Prefiero seguir liviano | Cada uno conoce su cuerpo. {f2 c1}
# vestuario pj>45
El club atrasa dos meses los sueldos de los empleados.
- El plantel pone la diferencia | No lo contaron. Se supo igual. {h10 c5 p-20}
- Le pido una reunión a la dirigencia | 55 | Pagaron en una semana. {h5 d1} | Se estiró un mes más. {c-3}
# cancha pj>20
El partido se suspende a los 60 minutos y siguen al otro día.
- Me quedo con la ropa puesta | Dormiste con las canilleras. Ganaron. {c3 h4}
- Baño caliente y a descansar | Los treinta minutos más frescos de tu vida. {f3 d2}
# clasico pj>30 L
Tu suegro es de Banfield.
- Le regalo una camiseta de Lanús | La usa para lavar el auto. Pero la usa. {c4 h5}
- Este domingo no se habla de fútbol | Duró once minutos. {c3}
# clasico pj>30 L
En la previa del clásico te mandan un mensaje provocándote.
- No contesto | Contestaste en la cancha. {h6 n1}
- Lo pego en el vestuario | 65 | Salieron con otra cara. {d5 h5} | Se pasaron de revoluciones. {l3 c-2}
# cancha CAM pj>18
El técnico te pide hacer tiempo y no te gusta.
- Me ato los cordones cuatro veces | Ganamos por uno. {d6 h1}
- Sigo jugando | 45 | Hicimos el segundo. {h6} | Nos empataron. {d-8}
# cancha CAM pj>22
Lateral en ataque y saque largo. Nadie quiere hacerlo.
- Aprendo a sacarlo como un córner | De ahí salió un gol. {a1 n1 d3}
- Que lo saque el lateral | Para eso está. {c0}
# seleccion n>80 pj>50 19-33
Llamado de un número raro: te convocan a la Selección.
- Le aviso primero a mi vieja | Gritó tanto que se cortó la llamada. {c12 h6 n1 sel3}
- Lo confirmo dos veces por las dudas | Era verdad. {c8 h6 n1 sel3}
# seleccion n>82 pj>70 20-34
Te convocan, pero llegás con una molestia.
- Voy igual | 45 | Jugaste veinte minutos que valen una vida. {c10 h6 f-3} | Te rompiste en el calentamiento. {l25 f-6 c-5}
- Me recupero en el club | Te volvieron a llamar en la siguiente. {f5 d6}
`;
const EF = { n: 'n', f: 'f', c: 'c', d: 'd', h: 'h', p: 'p', g: 'g', a: 'a', l: 'l', t: 't', cap: 'cap', tur: 'tur', sel: 'sel' };
const efectos = (t) => Object.fromEntries([...t.matchAll(/([a-z]+)(-?\d+)/g)].map(([, k, v]) => { if (!EF[k]) throw new Error(`Efecto desconocido: ${k}`); return [k, +v]; }));
const salida = (t) => { const m = t.trim().match(/^(.*?)\s*\{(.*)\}$/s); return [m[1], efectos(m[2])]; };
const condicion = (t) => {
  const r = { pos: null, de: 17, a: 45, veces: 1, donde: '', min: [], cap: null, tur: false };
  for (const x of t) { let m; if (['L', 'F', 'X', 'I', 'EUR'].includes(x)) r.donde = x; else if ((m = x.match(/^(\d+)-(\d+)$/))) [r.de, r.a] = [+m[1], +m[2]]; else if ((m = x.match(/^x(\d)$/))) r.veces = +m[1]; else if ((m = x.match(/^(pj|h|d|p|n)([<>])(\d+)$/))) r.min.push([m[1], m[2], +m[3]]); else if (x === 'cap') r.cap = 1; else if (x === 'nocap') r.cap = 0; else if (x === 'turbio') r.tur = true; else if (/^[A-Z,]+$/.test(x)) r.pos = x === 'CAM' ? ['DEF', 'MED', 'DEL'] : x.split(','); else throw new Error(`Condición desconocida: ${x}`); }
  return r;
};
export const CONSIGNAS = TEXTO.trim().split(/^# /m).filter(Boolean).map((b, id) => { const [cab, t, ...op] = b.trim().split('\n'), [tema, ...c] = cab.trim().split(/\s+/); return { id, tema, si: condicion(c), t, op: op.map((o) => { const p = o.replace(/^- /, '').split(' | '); return p.length === 2 ? { t: p[0], pr: null, bien: salida(p[1]) } : { t: p[0], pr: +p[1] / 100, bien: salida(p[2]), mal: salida(p[3]) }; }) }; });
// Si una consigna le puede tocar a este jugador en este momento. e: la carrera; zona: las letras del lugar donde juega (vacío en Lanús).
export function puede(q, e, zona = '') {
  const s = q.si; if (s.pos && !s.pos.includes(e.p)) return false; if (e.e < s.de || e.e > s.a) return false; if ((e.us[q.id] ?? 0) >= s.veces) return false;
  if (s.donde === 'L' ? e.club : s.donde && !zona.includes(s.donde)) return false; if (s.cap === 1 && (!e.cap || e.club)) return false; if (s.cap === 0 && e.cap) return false; if (s.tur && !e.tur) return false;
  return s.min.every(([k, o, v]) => { const x = { pj: e.pj + e.afpj, h: e.h, d: e.d, p: e.plata, n: e.n }[k]; return o === '>' ? x > v : x < v; });
}
