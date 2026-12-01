// Menú adaptable para pantallas pequeñas
document.addEventListener("DOMContentLoaded", () => {
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(open));
      menuToggle.textContent = open ? "✕" : "☰";
    });
  }

  setupQuadratic();
  setupGeometry();
  setupGrades();
  setupInventory();
});

function formatNumber(value) {
  if (!Number.isFinite(value)) return String(value);
  return Number(value.toFixed(6)).toString();
}

function setupQuadratic() {
  const form = document.getElementById("quadraticForm");
  if (!form) return;
  const result = document.getElementById("quadraticResult");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const a = Number(document.getElementById("coefA").value);
    const b = Number(document.getElementById("coefB").value);
    const c = Number(document.getElementById("coefC").value);
    if (![a,b,c].every(Number.isFinite)) {
      result.innerHTML = '<p class="error-message">Escribe valores numéricos válidos.</p>'; return;
    }
    if (a === 0) {
      result.innerHTML = '<p class="error-message">El coeficiente A no puede ser 0: si A = 0, no es una ecuación cuadrática.</p>'; return;
    }
    const discriminant = b*b - 4*a*c;
    let values = "";
    let explanation = "";
    if (discriminant > 0) {
      const x1 = (-b + Math.sqrt(discriminant))/(2*a);
      const x2 = (-b - Math.sqrt(discriminant))/(2*a);
      values = `<div class="result-values"><div class="result-value"><small>Primera solución (x₁)</small><strong>${formatNumber(x1)}</strong></div><div class="result-value"><small>Segunda solución (x₂)</small><strong>${formatNumber(x2)}</strong></div></div>`;
      explanation = "El discriminante es positivo, por lo tanto existen dos soluciones reales diferentes.";
    } else if (discriminant === 0) {
      const x = -b/(2*a);
      values = `<div class="result-values"><div class="result-value"><small>Solución doble</small><strong>${formatNumber(x)}</strong></div></div>`;
      explanation = "El discriminante es cero, por lo tanto existe una solución real doble.";
    } else {
      const real = -b/(2*a);
      const imaginary = Math.sqrt(-discriminant)/(2*Math.abs(a));
      values = `<div class="result-values"><div class="result-value"><small>Parte real</small><strong>${formatNumber(real)}</strong></div><div class="result-value"><small>Parte imaginaria</small><strong>± ${formatNumber(imaginary)}i</strong></div></div>`;
      explanation = "El discriminante es negativo, por lo tanto las soluciones son complejas y no reales.";
    }
    result.innerHTML = `<div class="result-title">Resultado de la ecuación</div>${values}<div class="steps"><strong>Procedimiento:</strong><br>1. Discriminante: Δ = b² − 4ac = ${formatNumber(discriminant)}.<br>2. Fórmula general: x = (−b ± √Δ) / 2a.<br>3. ${explanation}</div>`;
  });
  form.addEventListener("reset", () => {
    result.innerHTML = '<div class="result-empty">Ingresa los coeficientes y presiona “Resolver ecuación”.</div>';
  });
}

function setupGeometry() {
  const form = document.getElementById("geometryForm");
  if (!form) return;
  const tabs = [...document.querySelectorAll(".shape-tab")];
  const inputs = document.getElementById("geometryInputs");
  const title = document.getElementById("shapeTitle");
  const formula = document.getElementById("shapeFormula");
  const illustration = document.getElementById("shapeIllustration");
  const result = document.getElementById("geometryResult");
  let current = "square";

  const configs = {
    square: {title:"Cuadrado", formula:"Área = lado × lado · Perímetro = 4 × lado", fields:[["side","Lado"]], shape:'<div class="shape-square"></div>'},
    rectangle: {title:"Rectángulo", formula:"Área = base × altura · Perímetro = 2 × (base + altura)", fields:[["base","Base"],["height","Altura"]], shape:'<div class="shape-rectangle"></div>'},
    triangle: {title:"Triángulo", formula:"Área = (base × altura) / 2 · Perímetro = suma de sus lados", fields:[["base","Base"],["height","Altura"],["sideA","Lado A"],["sideB","Lado B"]], shape:'<div class="shape-triangle"></div>'},
    circle: {title:"Círculo", formula:"Área = π × radio² · Perímetro = 2 × π × radio", fields:[["radius","Radio"]], shape:'<div class="shape-circle"></div>'}
  };

  function renderShape() {
    const cfg = configs[current];
    title.textContent = cfg.title;
    formula.textContent = cfg.formula;
    illustration.innerHTML = cfg.shape + `<span>${cfg.title}</span>`;
    inputs.innerHTML = cfg.fields.map(([id,label]) => `<label>${label}<input type="number" id="${id}" min="0" step="any" placeholder="Ingresa ${label.toLowerCase()}" required></label>`).join("");
    result.innerHTML = '<div class="result-empty">Ingresa las medidas y presiona “Calcular”.</div>';
  }

  tabs.forEach(tab => tab.addEventListener("click", () => {
    current = tab.dataset.shape;
    tabs.forEach(t => t.classList.toggle("active", t === tab));
    renderShape();
  }));

  form.addEventListener("submit", event => {
    event.preventDefault();
    const get = id => Number(document.getElementById(id)?.value);
    let area, perimeter;
    if (current === "square") {
      const s=get("side"); if (!(s>0)) return geometryError();
      area=s*s; perimeter=4*s;
    } else if (current === "rectangle") {
      const b=get("base"), h=get("height"); if (!(b>0&&h>0)) return geometryError();
      area=b*h; perimeter=2*(b+h);
    } else if (current === "triangle") {
      const b=get("base"), h=get("height"), a=get("sideA"), c=get("sideB");
      if (!(b>0&&h>0&&a>0&&c>0)) return geometryError();
      if (a+b<=c || a+c<=b || b+c<=a) {
        result.innerHTML='<p class="error-message">Esas tres longitudes no forman un triángulo válido. Revisa la base y los lados.</p>'; return;
      }
      area=(b*h)/2; perimeter=a+b+c;
    } else {
      const r=get("radius"); if (!(r>0)) return geometryError();
      area=Math.PI*r*r; perimeter=2*Math.PI*r;
    }
    result.innerHTML=`<div class="result-title">Resultados · ${configs[current].title}</div><div class="result-values"><div class="result-value"><small>Área</small><strong>${formatNumber(area)} u²</strong></div><div class="result-value"><small>Perímetro</small><strong>${formatNumber(perimeter)} u</strong></div></div><div class="steps">Los resultados están expresados en unidades (u) y unidades cuadradas (u²).</div>`;
  });

  function geometryError() {
    result.innerHTML='<p class="error-message">Introduce medidas numéricas mayores que cero en todos los campos.</p>';
  }
  renderShape();
}

function setupGrades() {
  const form = document.getElementById("gradeForm");
  if (!form) return;
  const table = document.getElementById("studentsTable");
  const storageKey = "edutools_students_v1";
  let students = [];
  try { students = JSON.parse(localStorage.getItem(storageKey) || "[]"); } catch { students = []; }
  if (!Array.isArray(students)) students = [];

  function save() {
    localStorage.setItem(storageKey, JSON.stringify(students));
    render();
  }
  function render() {
    if (!students.length) {
      table.innerHTML='<tr><td colspan="7" class="empty-cell">Todavía no hay alumnos registrados.</td></tr>'; return;
    }
    table.innerHTML = students.map((s,index) => {
      const avg=(s.g1+s.g2+s.g3)/3;
      return `<tr><td>${escapeHTML(s.name)}</td><td>${escapeHTML(s.id)}</td><td>${escapeHTML(s.specialty || "No especificada")}</td><td>${formatNumber(s.g1)}</td><td>${formatNumber(s.g2)}</td><td>${formatNumber(s.g3)}</td><td class="average">${formatNumber(avg)}</td></tr>`;
    }).join("");
  }
  form.addEventListener("submit", event => {
    event.preventDefault();
    const name=document.getElementById("studentName").value.trim();
    const id=document.getElementById("studentId").value.trim();
    const specialty=document.getElementById("studentSpecialty").value.trim();
    const g1=Number(document.getElementById("grade1").value);
    const g2=Number(document.getElementById("grade2").value);
    const g3=Number(document.getElementById("grade3").value);
    if (!name || !id || !specialty || [g1,g2,g3].some(n => !Number.isFinite(n)||n<0||n>100)) {
      alert("Completa todos los campos y utiliza calificaciones entre 0 y 100."); return;
    }
    if (students.some(s => s.id.toLowerCase() === id.toLowerCase())) {
      alert("Ya existe un alumno con esa matrícula."); return;
    }
    students.push({name,id,specialty,g1,g2,g3});
    save(); form.reset();
  });
  render();
}

function setupInventory() {
  const form = document.getElementById("productForm");
  if (!form) return;

  const feedback = document.getElementById("inventoryFeedback");
  const table = document.getElementById("productsTable");
  const search = document.getElementById("productSearch");
  const productId = document.getElementById("productId");
  const codeInput = document.getElementById("productCode");
  const nameInput = document.getElementById("productName");
  const categoryInput = document.getElementById("productCategory");
  const quantityInput = document.getElementById("productQuantity");
  const priceInput = document.getElementById("productPrice");
  const supplierInput = document.getElementById("productSupplier");
  const descriptionInput = document.getElementById("productDescription");
  const formTitle = document.getElementById("productFormTitle");
  const saveButton = document.getElementById("saveProductButton");
  const cancelButton = document.getElementById("cancelEditButton");
  const storageKey = "edutools_products_v1";
  let products = [];

  function showFeedback(message, type) {
    feedback.textContent = message;
    feedback.className = `alert alert-${type}`;
    feedback.setAttribute("role", type === "danger" ? "alert" : "status");
  }

  try {
    const storedProducts = localStorage.getItem(storageKey);
    products = storedProducts ? JSON.parse(storedProducts) : [];
    if (!Array.isArray(products) || products.some(product =>
      !product || typeof product.id !== "string" ||
      typeof product.code !== "string" || typeof product.name !== "string" ||
      typeof product.category !== "string" || typeof product.supplier !== "string" ||
      typeof product.description !== "string" ||
      !Number.isInteger(product.quantity) || product.quantity < 0 ||
      !Number.isFinite(product.price) || product.price < 0
    )) {
      throw new Error("Los datos guardados no tienen el formato esperado.");
    }
  } catch {
    showFeedback("No se pudieron leer los productos guardados. Revisa el almacenamiento de este navegador antes de continuar.", "danger");
    form.querySelectorAll("input, textarea, button").forEach(control => { control.disabled = true; });
    renderProducts();
    return;
  }

  function formatPrice(value) {
    return `$${new Intl.NumberFormat("es-MX", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value)}`;
  }

  function saveProducts(nextProducts) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(nextProducts));
    } catch {
      showFeedback("No se pudieron guardar los cambios. Revisa el espacio disponible y los permisos de almacenamiento del navegador.", "danger");
      return false;
    }
    products = nextProducts;
    renderProducts();
    return true;
  }

  function updateSummary() {
    document.getElementById("inventoryCount").textContent = String(products.length);
    document.getElementById("inventoryUnits").textContent = String(
      products.reduce((total, product) => total + product.quantity, 0)
    );
    document.getElementById("inventoryValue").textContent = formatPrice(
      products.reduce((total, product) => total + product.quantity * product.price, 0)
    );
  }

  function createCell(value) {
    const cell = document.createElement("td");
    cell.textContent = value;
    return cell;
  }

  function renderProducts() {
    const query = search.value.trim().toLowerCase();
    const visibleProducts = products.filter(product =>
      [product.code, product.name, product.category, product.supplier]
        .some(value => value.toLowerCase().includes(query))
    );
    table.replaceChildren();

    if (!visibleProducts.length) {
      const row = document.createElement("tr");
      const cell = document.createElement("td");
      cell.colSpan = 7;
      cell.className = "text-center inventory-empty";
      cell.textContent = products.length
        ? "No hay productos que coincidan con la búsqueda."
        : "Todavía no hay productos registrados.";
      row.append(cell);
      table.append(row);
    } else {
      visibleProducts.forEach(product => {
        const row = document.createElement("tr");
        row.append(createCell(product.code));

        const nameCell = document.createElement("td");
        const name = document.createElement("strong");
        name.textContent = product.name;
        nameCell.append(name);
        if (product.description) {
          const description = document.createElement("small");
          description.className = "d-block inventory-description";
          description.textContent = product.description;
          nameCell.append(description);
        }
        row.append(nameCell, createCell(product.category), createCell(String(product.quantity)));
        row.append(createCell(formatPrice(product.price)), createCell(product.supplier || "—"));

        const actions = document.createElement("td");
        actions.className = "text-nowrap";
        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.className = "btn btn-sm btn-outline-primary me-1";
        editButton.textContent = "Editar";
        editButton.addEventListener("click", () => startEditing(product));
        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "btn btn-sm btn-outline-danger";
        deleteButton.textContent = "Eliminar";
        deleteButton.addEventListener("click", () => deleteProduct(product));
        actions.append(editButton, deleteButton);
        row.append(actions);
        table.append(row);
      });
    }
    updateSummary();
  }

  function resetForm() {
    form.reset();
    productId.value = "";
    formTitle.textContent = "Registrar producto";
    saveButton.textContent = "Guardar producto";
    cancelButton.classList.add("d-none");
  }

  function startEditing(product) {
    productId.value = product.id;
    codeInput.value = product.code;
    nameInput.value = product.name;
    categoryInput.value = product.category;
    quantityInput.value = String(product.quantity);
    priceInput.value = String(product.price);
    supplierInput.value = product.supplier;
    descriptionInput.value = product.description;
    formTitle.textContent = `Editar producto: ${product.name}`;
    saveButton.textContent = "Guardar cambios";
    cancelButton.classList.remove("d-none");
    feedback.className = "alert d-none";
    form.scrollIntoView({ behavior: "smooth", block: "start" });
    codeInput.focus({ preventScroll: true });
  }

  function deleteProduct(product) {
    if (!window.confirm(`¿Eliminar el producto "${product.name}"?`)) return;
    if (saveProducts(products.filter(item => item.id !== product.id))) {
      if (productId.value === product.id) resetForm();
      showFeedback("El producto se eliminó correctamente.", "success");
    }
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    const code = codeInput.value.trim();
    const name = nameInput.value.trim();
    const category = categoryInput.value.trim();
    const quantity = Number(quantityInput.value);
    const price = Number(priceInput.value);
    if (!code || !name || !category || !Number.isInteger(quantity) || quantity < 0 || !Number.isFinite(price) || price < 0) {
      showFeedback("Completa los campos obligatorios con una cantidad entera y un precio válido (cero o mayor).", "danger");
      return;
    }

    const editingId = productId.value;
    if (products.some(product =>
      product.code.toLowerCase() === code.toLowerCase() && product.id !== editingId
    )) {
      showFeedback("Ya existe un producto con ese código. Cada código debe ser único.", "danger");
      return;
    }

    const product = {
      id: editingId || (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`),
      code,
      name,
      category,
      quantity,
      price,
      supplier: supplierInput.value.trim(),
      description: descriptionInput.value.trim()
    };
    const nextProducts = editingId
      ? products.map(item => item.id === editingId ? product : item)
      : [...products, product];

    if (saveProducts(nextProducts)) {
      resetForm();
      showFeedback(editingId ? "Los cambios del producto se guardaron correctamente." : "El producto se guardó correctamente.", "success");
    }
  });

  cancelButton.addEventListener("click", () => {
    resetForm();
    feedback.className = "alert d-none";
  });
  search.addEventListener("input", renderProducts);
  renderProducts();
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  })[char]);
}
