const lista = document.getElementById("lista");
const boton = document.getElementById("cargar");

boton.addEventListener("click", async () => {
  lista.innerHTML = "";

  const respuesta = await fetch("http://localhost:3001/productos");
  const productos = await respuesta.json();

  productos.forEach(producto => {
    const item = document.createElement("li");
    item.textContent = `${producto.nombre} - $${producto.precio}`;
    lista.appendChild(item);
  });
});