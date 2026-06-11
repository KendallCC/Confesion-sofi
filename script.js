// ===============================
// CONFIGURACIÓN DE FORMSPREE
// ===============================
// Cambia este enlace por el tuyo real de Formspree.
// Ejemplo: https://formspree.io/f/abcdwxyz

const FORMSPREE_URL = "https://formspree.io/f/mnjybzyb";


// ===============================
// PÁGINAS DEL LIBRO
// ===============================
// Cambia las imágenes y textos por los tuyos.
// Las fotos deben estar dentro de la carpeta img.

const pages = [
  {
    image: "img/1.jpeg",
    text: "Todo empezó sin planearlo, como esas cosas bonitas que llegan sin avisar."
  },
  {
    image: "img/2.jpeg",
    text: "Al principio tal vez no imaginaba lo importante que ibas a llegar a ser para mí."
  },
  {
    image: "img/3.jpeg",
    text: "Poco a poco, tu forma de ser se volvió una de mis partes favoritas de cada día."
  },
  {
    image: "img/4.jpeg",
    text: "Entre risas, conversaciones y momentos simples, empecé a sentir algo que ya no podía ignorar."
  },
  {
    image: "img/5.jpeg",
    text: "Cada recuerdo contigo me hizo darme cuenta de que no solo disfruto estar a tu lado, sino que quiero seguir haciéndolo."
  },
  {
    image: "img/6.jpeg",
    text: "No hice esto para presionarte, sino porque quería decirte de una forma especial lo mucho que significas para mí."
  },
  {
    image: "img/7.jpeg",
    text: "Y por eso, antes de seguir pasando páginas, quiero hacerte una pregunta que nace desde lo más sincero de mi corazón."
  }
];


// ===============================
// OPCIONES DE LA RULETA
// ===============================

const options = ["Cena", "Cine", "Picnic", "Café", "Helado", "Paseo"];

let currentPage = 0;
let selectedPlan = "";
let currentRotation = 0;


// ===============================
// AL CARGAR LA PÁGINA
// ===============================

window.onload = function () {
  const rejected = localStorage.getItem("proposalRejected");

  if (rejected === "true") {
    showScreen("noScreen");
  } else {
    showScreen("startScreen");
  }
};


// ===============================
// MOSTRAR PANTALLAS
// ===============================

function showScreen(screenId) {
  const screens = document.querySelectorAll(".screen");

  screens.forEach(screen => {
    screen.classList.remove("active");
  });

  const selectedScreen = document.getElementById(screenId);

  if (selectedScreen) {
    selectedScreen.classList.add("active");
  }
}


// ===============================
// INICIAR LIBRO
// ===============================

function startBook() {
  currentPage = 0;
  updateBook(false);

  const book = document.getElementById("book");
  const controls = document.getElementById("bookControls");

  if (book) {
    book.classList.remove("open");
    book.classList.add("closed");
  }

  if (controls) {
    controls.classList.add("hidden");
  }

  showScreen("bookScreen");
}


// ===============================
// ABRIR LIBRO
// ===============================

function openBook() {
  const book = document.getElementById("book");
  const controls = document.getElementById("bookControls");

  if (book) {
    book.classList.remove("closed");
    book.classList.add("open");
  }

  setTimeout(() => {
    if (controls) {
      controls.classList.remove("hidden");
    }
  }, 1100);
}


// ===============================
// ACTUALIZAR CONTENIDO DEL LIBRO
// ===============================

function updateBook(withAnimation = true) {
  const image = document.getElementById("bookImage");
  const text = document.getElementById("bookText");
  const rightPage = document.getElementById("rightPage");

  if (!image || !text || !rightPage) {
    return;
  }

  if (!withAnimation) {
    image.src = pages[currentPage].image;
    text.textContent = pages[currentPage].text;
    return;
  }

  rightPage.classList.remove("flip");

  setTimeout(() => {
    rightPage.classList.add("flip");

    setTimeout(() => {
      image.src = pages[currentPage].image;
      text.textContent = pages[currentPage].text;
    }, 250);
  }, 50);
}


// ===============================
// SIGUIENTE PÁGINA
// ===============================

function nextPage() {
  if (currentPage < pages.length - 1) {
    currentPage++;
    updateBook(true);
  } else {
    showScreen("questionScreen");
  }
}


// ===============================
// PÁGINA ANTERIOR
// ===============================

function prevPage() {
  if (currentPage > 0) {
    currentPage--;
    updateBook(true);
  }
}


// ===============================
// RESPUESTA: NO
// ===============================

function sayNo() {
  localStorage.setItem("proposalRejected", "true");

  sendToFormspree({
    mensaje: "Ella seleccionó No",
    respuesta: "No"
  });

  showScreen("noScreen");
}


// ===============================
// RESPUESTA: SÍ
// ===============================

function sayYes() {
  localStorage.removeItem("proposalRejected");

  sendToFormspree({
    mensaje: "Ella seleccionó Sí",
    respuesta: "Sí"
  });

  showScreen("yesScreen");
}


// ===============================
// GIRAR RULETA
// ===============================

function spinWheel() {
  const wheel = document.getElementById("wheel");
  const result = document.getElementById("result");
  const dateSection = document.getElementById("dateSection");

  if (!wheel || !result || !dateSection) {
    return;
  }

  result.textContent = "";
  dateSection.classList.add("hidden");

  const degreesPerOption = 360 / options.length;

  /*
    Orden real de la ruleta:
    0 = Cena
    1 = Cine
    2 = Picnic
    3 = Café
    4 = Helado
    5 = Paseo
  */
  const randomIndex = Math.floor(Math.random() * options.length);
  selectedPlan = options[randomIndex];

  /*
    Como en el CSS pusimos el primer segmento centrado arriba,
    cada opción está en:
    Cena = 0°
    Cine = 60°
    Picnic = 120°
    Café = 180°
    Helado = 240°
    Paseo = 300°
  */
  const targetAngle = randomIndex * degreesPerOption;

  /*
    Giramos la ruleta para que esa opción quede debajo de la flecha.
    Esto calcula la posición final correcta.
  */
  const desiredFinalRotation = (360 - targetAngle) % 360;

  /*
    Aquí corregimos el error:
    calculamos cuánto debe girar desde la posición actual,
    no desde cero.
  */
  const currentAngle = ((currentRotation % 360) + 360) % 360;
  const angleToMove = (desiredFinalRotation - currentAngle + 360) % 360;

  const extraSpins = 360 * 6;

  currentRotation += extraSpins + angleToMove;

  wheel.style.transform = `rotate(${currentRotation}deg)`;

  setTimeout(() => {
    result.textContent = `La ruleta eligió: ${selectedPlan}`;
    dateSection.classList.remove("hidden");
  }, 4200);
}


// ===============================
// ENVIAR FECHA Y HORA
// ===============================

function sendDate() {
  const date = document.getElementById("dateInput").value;
  const time = document.getElementById("timeInput").value;

  if (!selectedPlan) {
    alert("Primero debes girar la ruleta.");
    return;
  }

  if (!date || !time) {
    alert("Por favor selecciona una fecha y una hora.");
    return;
  }

  const data = {
    mensaje: "Ella confirmó la cita",
    respuesta: "Sí",
    plan: selectedPlan,
    fecha: date,
    hora: time
  };

  sendToFormspree(data)
    .then(() => {
      showScreen("finalScreen");
    })
    .catch(() => {
      alert("Hubo un problema enviando la respuesta. Inténtalo otra vez.");
    });
}


// ===============================
// ENVIAR DATOS A FORMSPREE
// ===============================

function sendToFormspree(data) {
  if (!FORMSPREE_URL || FORMSPREE_URL.includes("xxxxxxxx")) {
    console.log("Formspree no configurado todavía:", data);
    return Promise.resolve();
  }

  return fetch(FORMSPREE_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json"
    },
    body: JSON.stringify(data)
  })
  .then(response => {
    if (!response.ok) {
      throw new Error("Error al enviar datos a Formspree");
    }

    return response.json();
  });
}