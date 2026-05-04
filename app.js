// ================= CONFIG =================
const STORAGE_USERS = "kbros_users";
const STORAGE_SESSION = "kbros_session";
const STORAGE_CART = "kbros_cart";

function $(id) {
  return document.getElementById(id);
}

// ================= AUTH =================
function hashPassword(pass) {
  return btoa(pass);
}

function obtenerUsuarios() {
  return JSON.parse(localStorage.getItem(STORAGE_USERS)) || [];
}

function guardarUsuarios(usuarios) {
  localStorage.setItem(STORAGE_USERS, JSON.stringify(usuarios));
}

function obtenerSesion() {
  return JSON.parse(sessionStorage.getItem(STORAGE_SESSION));
}

function obtenerClaveCarrito() {
  const sesion = obtenerSesion();
  if (!sesion) return STORAGE_CART;
  return `kbros_cart_${sesion.user}`;
}

function guardarSesion(usuario) {
  sessionStorage.setItem(STORAGE_SESSION, JSON.stringify(usuario));
}

function cerrarSesionStorage() {
  sessionStorage.clear();
}

function mostrarMensaje(texto, tipo = "ok") {
  const caja = $("authMsg");
  if (!caja) return;
  caja.textContent = texto;
  caja.className = `form-msg ${tipo}`;
}

function mostrarLogin() {
  $("loginBox")?.classList.remove("hidden");
  $("registroBox")?.classList.add("hidden");
}

function mostrarRegistro() {
  $("registroBox")?.classList.remove("hidden");
  $("loginBox")?.classList.add("hidden");
}

function registrarUsuario() {
  const user = $("reg-user").value.trim();
  const email = $("reg-email").value.trim();
  const pass = $("reg-pass").value.trim();
  const direccion = $("reg-address").value.trim();
  const telefono = $("reg-phone").value.trim();

  if (!user || !email || !pass || !direccion || !telefono) {
    mostrarMensaje("Completa todos los campos", "error");
    return;
  }

  const usuarios = obtenerUsuarios();

  if (usuarios.find(u => u.user === user)) {
    mostrarMensaje("Usuario ya existe", "error");
    return;
  }

  usuarios.push({ user, email, pass: hashPassword(pass), direccion, telefono });
  guardarUsuarios(usuarios);

  mostrarMensaje("Registro exitoso", "ok");
  mostrarLogin();
}

function iniciarSesion() {
  const user = $("login-user").value.trim();
  const pass = $("login-pass").value.trim();

  const usuarios = obtenerUsuarios();

  const existe = usuarios.find(u =>
    (u.user === user || u.email === user) && u.pass === hashPassword(pass)
  );

  if (!existe) {
    mostrarMensaje("Datos incorrectos", "error");
    return;
  }

  guardarSesion(existe);
  window.location.href = "index.html";
}

function protegerMenu() {
  const sesion = obtenerSesion();
  if (!sesion) window.location.href = "auth.html";
  if ($("usuarioActivo")) $("usuarioActivo").textContent = sesion.user;
}

function cerrarSesion() {
  cerrarSesionStorage();
  window.location.href = "auth.html";
}

// ================= CARRITO =================
let carrito = [];

function obtenerCarrito() {
  const clave = obtenerClaveCarrito();
  return JSON.parse(sessionStorage.getItem(clave)) || [];
}

function guardarCarrito() {
  const clave = obtenerClaveCarrito();
  sessionStorage.setItem(clave, JSON.stringify(carrito));
}

function agregar(nombre, precio) {
  const existe = carrito.find(p => p.nombre === nombre);
  if (existe) {
    existe.cantidad++;
  } else {
    carrito.push({ nombre, precio, cantidad: 1 });
  }
  actualizarCarrito();
  mostrarToast("Producto agregado");
}

function eliminarProducto(index) {
  carrito.splice(index, 1);
  actualizarCarrito();
}

function cambiarCantidad(index, cambio) {
  carrito[index].cantidad += cambio;
  if (carrito[index].cantidad <= 0) carrito.splice(index, 1);
  actualizarCarrito();
}

function vaciarCarrito() {
  carrito = [];
  actualizarCarrito();
}

function actualizarCarrito() {
  const lista = $("listaCarrito");
  const total = $("total");

  if (!lista || !total) return;

  if (carrito.length === 0) {
    lista.innerHTML = `<p class="cart-empty">Tu carrito está vacío.</p>`;
    total.textContent = "$0";
    actualizarContador();
    guardarCarrito();
    return;
  }

  lista.innerHTML = carrito.map((item, i) => `
    <div class="cart-item">
      <div class="cart-item-info">
        <h4 class="cart-item-title">${item.nombre}</h4>
        <p class="cart-item-price">$${item.precio.toLocaleString("es-CL")} x ${item.cantidad}</p>
      </div>

      <div class="cart-item-actions">
        <button class="btn-qty" onclick="cambiarCantidad(${i}, -1)">-</button>
        <span class="cart-item-count">${item.cantidad}</span>
        <button class="btn-qty" onclick="cambiarCantidad(${i}, 1)">+</button>
        <button class="btn-remove" onclick="eliminarProducto(${i})">✕</button>
      </div>
    </div>
  `).join("");

  const suma = carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);
  total.textContent = "$" + suma.toLocaleString("es-CL");

  guardarCarrito();
  actualizarContador();
}

function actualizarContador() {
  const contador = $("contador");
  if (!contador) return;
  contador.textContent = carrito.reduce((a, b) => a + b.cantidad, 0);
}

// ================= UI =================
function abrirCarrito() {
  $("cartPanel").classList.add("open");
  $("cartOverlay").classList.add("show");
}

function cerrarCarrito() {
  $("cartPanel").classList.remove("open");
  $("cartOverlay").classList.remove("show");
}

function mostrarToast(msg) {
  const toast = $("toast");
  if (!toast) return;

  toast.textContent = msg;
  toast.classList.add("show");

  // 🔥 animación contador
  const contador = $("contador");
  if (contador) {
    contador.classList.add("pop");
    setTimeout(() => contador.classList.remove("pop"), 300);
  }

  setTimeout(() => toast.classList.remove("show"), 2000);
}

// ================= MODAL BEBIDAS =================
function abrirModalBebidas() {
  $("modalBebidas").classList.add("show");
}

function cerrarModalBebidas() {
  $("modalBebidas").classList.remove("show");
}

function seleccionarBebida(nombre, precio) {
  agregar(nombre, precio);
  cerrarModalBebidas();
  mostrarToast("Bebida agregada");
}

// ================= PAGO =================
function abrirPago() {
  $("modalPago").classList.add("show");
}

function cerrarPago() {
  $("modalPago").classList.remove("show");
}

function pagar() {
  if (!carrito || carrito.length === 0) {
    cerrarPago();
    mostrarToast("Debes agregar productos al carrito primero", "error");
    return;
  }

  const numero = document.getElementById("card-number").value.replace(/\s/g, "");
  const nombre = document.getElementById("card-name").value.trim();
  const fecha = document.getElementById("card-ex").value.trim();
  const cvv = document.getElementById("card-cvv").value.trim();

  if (!numero || !nombre || !fecha || !cvv) {
    mostrarToast("Completa todos los campos", "error");
    return;
  }

  // TARJETA INVÁLIDA
  if (
    numero === "1111111111111111" &&
    fecha === "01/20" &&
    cvv === "000"
  ) {
    mostrarToast("Pago rechazado: tarjeta inválida", "error");
    return;
  }

  // TARJETA VÁLIDA 1
  if (
    numero === "4242424242424242" &&
    fecha === "12/34" &&
    cvv === "123"
  ) {
    generarBoletaPDF();
    carrito = [];
    actualizarCarrito();
    cerrarPago();
    mostrarToast("Pago realizado con éxito", "success");
    return;
  }

  // TARJETA VÁLIDA 2
  if (
    numero === "5555555555554444" &&
    nombre.toLowerCase() === "juan perez" &&
    fecha === "11/30" &&
    cvv === "456"
  ) {
    generarBoletaPDF();
    carrito = [];
    actualizarCarrito();
    cerrarPago();
    mostrarToast("Pago realizado con éxito", "success");
    return;
  }

  mostrarToast("Datos de tarjeta incorrectos", "error");
}

// ================= BOLETA PDF =================
function generarBoletaPDF() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  let y = 20;

  doc.setFontSize(18);
  doc.text("🍔 Hamburguesas los K-Bros", 20, y);

  y += 10;
  doc.setFontSize(12);
  doc.text("Boleta de compra", 20, y);

  y += 10;
  doc.text("Fecha: " + new Date().toLocaleString(), 20, y);

  y += 10;
  doc.text("------------------------------", 20, y);

  y += 10;

  let total = 0;

  carrito.forEach(item => {
    const subtotal = item.precio * item.cantidad;
    total += subtotal;

    doc.text(`${item.nombre} x${item.cantidad}`, 20, y);
    y += 6;
    doc.text(`$${subtotal.toLocaleString("es-CL")}`, 20, y);
    y += 10;
  });

  doc.text("------------------------------", 20, y);
  y += 10;

  doc.setFontSize(14);
  doc.text(`TOTAL: $${total.toLocaleString("es-CL")}`, 20, y);

  y += 15;
  doc.setFontSize(10);
  doc.text("Gracias por tu compra 🍔", 20, y);

  doc.save("boleta_kbros.pdf");
}

// ================= INPUTS =================
function formatearTelefono(input) {
  input.value = input.value.replace(/[^0-9+ ]/g, "");
}

function formatearTarjeta(input) {
  input.value = input.value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim();
}

function formatearFecha(input) {
  input.value = input.value.replace(/\D/g, '').replace(/(\d{2})(\d)/, '$1/$2');
}

function formatearCvv(input) {
  input.value = input.value.replace(/\D/g, '').slice(0,3);
}

function validarNombre(input) {
  input.value = input.value.replace(/[^a-zA-Z ]/g, '');
}

// ================= INIT =================
document.addEventListener("DOMContentLoaded", () => {
  if (document.body.classList.contains("menu-body")) {
    protegerMenu();
    carrito = obtenerCarrito();
    actualizarCarrito();
  }
});

// ================= GLOBAL =================
window.agregar = agregar;
window.eliminarProducto = eliminarProducto;
window.cambiarCantidad = cambiarCantidad;
window.vaciarCarrito = vaciarCarrito;
window.abrirCarrito = abrirCarrito;
window.cerrarCarrito = cerrarCarrito;
window.abrirPago = abrirPago;
window.cerrarPago = cerrarPago;
window.pagar = pagar;
window.abrirModalBebidas = abrirModalBebidas;
window.cerrarModalBebidas = cerrarModalBebidas;
window.seleccionarBebida = seleccionarBebida;