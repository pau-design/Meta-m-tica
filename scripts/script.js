const $grid = document.getElementById('grid');
    const conf = { cols: parseInt(getComputedStyle(document.documentElement).getPropertyValue('--cols'))||20, rows: parseInt(getComputedStyle(document.documentElement).getPropertyValue('--rows'))||10 };
    function buildGrid(){ 
      $grid.innerHTML=''; 
      for(let r=0;r<conf.rows;r++){ 
        for(let c=0;c<conf.cols;c++){ 
          const d=document.createElement('div'); 
          d.className='tile'; 
          d.dataset.row = r; d.dataset.col = c; 
          $grid.appendChild(d); 
        } 
      } 
    }
    buildGrid();

    let isSelecting = false, startRow=null, startCol=null, endRow=null, endCol=null, previewTiles=[];
    let mouseDownTime = 0;
    let mouseDownPosition = { x: 0, y: 0 };
    
    // Función para crear efecto de partículas
    function createParticleEffect(element) {
      const rect = element.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      
      for (let i = 0; i < 8; i++) {
        const particle = document.createElement('div');
        particle.style.position = 'fixed';
        particle.style.left = centerX + 'px';
        particle.style.top = centerY + 'px';
        particle.style.width = '4px';
        particle.style.height = '4px';
        particle.style.backgroundColor = 'var(--accent)';
        particle.style.borderRadius = '50%';
        particle.style.pointerEvents = 'none';
        particle.style.zIndex = '1000';
        
        const angle = (i / 8) * Math.PI * 2;
        const distance = 30 + Math.random() * 20;
        const endX = centerX + Math.cos(angle) * distance;
        const endY = centerY + Math.sin(angle) * distance;
        
        particle.style.transition = 'all 0.6s ease-out';
        document.body.appendChild(particle);
        
        requestAnimationFrame(() => {
          particle.style.left = endX + 'px';
          particle.style.top = endY + 'px';
          particle.style.opacity = '0';
          particle.style.transform = 'scale(0)';
        });
        
        setTimeout(() => {
          if (particle.parentNode) {
            particle.parentNode.removeChild(particle);
          }
        }, 600);
      }
    }

    // Función para crear efecto pixel retro
    function createPixelRetroEffect() {
      const stage = document.querySelector('.stage');
      const pixelContainer = document.createElement('div');
      pixelContainer.className = 'pixel-retro-effect';
      pixelContainer.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        pointer-events: none;
        z-index: 1;
      `;
      
      // Crear píxeles aleatorios
      for (let i = 0; i < 50; i++) {
        const pixel = document.createElement('div');
        pixel.style.cssText = `
          position: absolute;
          width: 2px;
          height: 2px;
          background: rgba(13, 24, 41, ${0.3 + Math.random() * 0.4});
          left: ${Math.random() * 100}%;
          top: ${Math.random() * 100}%;
          animation: pixelFlicker ${0.5 + Math.random() * 1}s infinite;
        `;
        pixelContainer.appendChild(pixel);
      }
      
      stage.appendChild(pixelContainer);
      
      // Remover el efecto después de 3 segundos
      setTimeout(() => {
        if (pixelContainer.parentNode) {
          pixelContainer.parentNode.removeChild(pixelContainer);
        }
      }, 3000);
    }

    // Función para actualizar el fondo
    function updateBackground() {
      const stage = document.querySelector('.stage');
      const hiddenTiles = document.querySelectorAll('.tile[style*="display: none"]');
      if (hiddenTiles.length > 0) {
        stage.classList.add('tiles-hidden');
        createPixelRetroEffect();
      } else {
        stage.classList.remove('tiles-hidden');
      }
    }

    // Función para manejar clic individual en tiles
    function handleTileClick(tile) {
      // Siempre eliminar el tile con animación
      createParticleEffect(tile);
      tile.classList.add('removing');
      
      setTimeout(() => {
        tile.style.display = 'none';
        tile.classList.remove('selected', 'removing');
        tile.innerHTML = '';
        updateBackground();
      }, 300);
    }
    
    $grid.addEventListener('mousedown', e=>{
      if(e.button!==0) return;
      if(e.target.classList.contains('tile')){
        mouseDownTime = Date.now();
        mouseDownPosition = { x: e.clientX, y: e.clientY };
        isSelecting = true;
        startRow = +e.target.dataset.row; startCol = +e.target.dataset.col;
        endRow = startRow; endCol = startCol; clearPreview(); document.body.style.userSelect="none";
      }
    });
    $grid.addEventListener('mousemove', e=>{
      if(isSelecting && e.target.classList.contains('tile')){
        endRow = +e.target.dataset.row; endCol = +e.target.dataset.col; showPreviewBlock(startRow,startCol,endRow,endCol);
      }
    });
    document.addEventListener('mouseup', (e)=>{
      if(isSelecting){
        const mouseUpTime = Date.now();
        const timeDiff = mouseUpTime - mouseDownTime;
        const distance = Math.sqrt(
          Math.pow(e.clientX - mouseDownPosition.x, 2) + 
          Math.pow(e.clientY - mouseDownPosition.y, 2)
        );
        
        // Si fue un clic rápido y no se movió mucho, es un clic individual
        if (timeDiff < 200 && distance < 10) {
          const clickedTile = document.elementFromPoint(e.clientX, e.clientY);
          if (clickedTile && clickedTile.classList.contains('tile')) {
            handleTileClick(clickedTile);
          }
        } else {
          // Es un arrastre, seleccionar bloque
          animateBlockSelection(startRow,startCol,endRow,endCol);
        }
        
        isSelecting=false; 
        document.body.style.userSelect=""; 
        clearPreview();
      }
    });
    function showPreviewBlock(r1,c1,r2,c2){
      clearPreview(); let minR=Math.min(r1,r2), maxR=Math.max(r1,r2), minC=Math.min(c1,c2), maxC=Math.max(c1,c2);
      for(let r=minR;r<=maxR;r++){ for(let c=minC;c<=maxC;c++){
        let tile=$grid.querySelector(`.tile[data-row="${r}"][data-col="${c}"]`);
        if(tile && !tile.classList.contains('selected')){ tile.classList.add('preview'); previewTiles.push(tile); }
      }}}
    function clearPreview(){ previewTiles.forEach(t=>t.classList.remove('preview')); previewTiles=[]; }
    function animateBlockSelection(r1,c1,r2,c2){
      let minR=Math.min(r1,r2), maxR=Math.max(r1,r2), minC=Math.min(c1,c2), maxC=Math.max(c1,c2); let tiles=[];
      for(let r=minR;r<=maxR;r++){ for(let c=minC;c<=maxC;c++){
        let tile=$grid.querySelector(`.tile[data-row="${r}"][data-col="${c}"]`); 
        if(tile && tile.style.display !== 'none') tiles.push(tile);
      }} 
      tiles.forEach((tile,i)=>{ 
        setTimeout(()=>{ 
          createParticleEffect(tile);
          tile.classList.add('removing');
          setTimeout(() => {
            tile.style.display = 'none';
            tile.classList.remove('removing');
            tile.innerHTML = '';
            updateBackground();
          }, 300);
        }, i*50); 
      });
    }
    document.getElementById('resetGridBtn').addEventListener('click', ()=>{ 
      // Restaurar todos los tiles eliminados
      document.querySelectorAll('.tile').forEach(tile => {
        tile.style.display = '';
        tile.classList.remove('selected', 'removing');
        tile.innerHTML = '';
      });
      updateBackground();
    });

    /* -------- Navegación modal -------- */
    const chooser=document.getElementById('chooser');
    const goalModal=document.getElementById('goalModal');
    const options=document.querySelectorAll('.option');
    const continueBtn=document.getElementById('continueBtn');
    let selected=null;
    options.forEach(o=>o.addEventListener('click',()=>{ options.forEach(x=>x.classList.remove('selected')); o.classList.add('selected'); selected=o.dataset.option; continueBtn.disabled=false; }));


    //  evento boton ahorros
   continueBtn.addEventListener('click', () => {
  chooser.style.display = 'none';

  if (selected === 'goal') {
    goalModal.style.display = 'flex';
  } else if (selected === 'savings') {
    savingsModal.style.display = 'flex';

    // Botón volver
    if (!document.querySelector('#savingsModal .goal-back-btn')) {
      const backBtn = document.createElement('button');
      backBtn.className = 'goal-back-btn';
      backBtn.title = 'Volver';
      backBtn.innerHTML = '<i class="fa-solid fa-arrow-left"></i>';
      savingsModal.prepend(backBtn);

      backBtn.addEventListener('click', () => {
        savingsModal.style.display = 'none';
        chooser.style.display = 'flex';
      });
    }
  }
});



    /* -------- Dropdown de objetivos con íconos -------- */

    const icons = {
      casa:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 10v10h14V10"/><path d="M9 20v-6h6v6"/></svg>`,
      auto:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 13l2-5h14l2 5"/><path d="M5 16h14"/><circle cx="7" cy="17.5" r="2"/><circle cx="17" cy="17.5" r="2"/></svg>`,
      retiro:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="7" r="3"/><path d="M6 21v-2a4 4 0 014-4h4a4 4 0 014 4v2"/></svg>`,
      viaje:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 21l-1-4-3-3 2-2 3 3 4 1 7-7-2-2-7 7-1-4-3-3-2 2 3 3 1 4"/></svg>`,
      boda:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.2"/><path d="M4 20a8 8 0 0116 0H4z"/></svg>`,
      educ:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10l-10 6L2 10l10-6 10 6z"/><path d="M6 12v5a6 6 0 0012 0v-5"/></svg>`,
      negocio:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M16 7V4H8v3"/></svg>`,
      emergencia:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="12" rx="3"/><path d="M12 8v8M8 12h8"/></svg>`,
      donaciones:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 8.6a5.5 5.5 0 00-7.8 0L12 9.6l-1-1a5.5 5.5 0 00-7.8 7.8l8.8 8.1 8.8-8.1a5.5 5.5 0 000-7.8z"/></svg>`,
      familiar:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M2 21v-1a6 6 0 016-6h0a6 6 0 016 6v1M14 21v-1a6 6 0 016-6"/></svg>`
    };

    const GOALS = [
      {id:'casa', label:'Comprar casa/departamento', icon:icons.casa},
      {id:'auto', label:'Comprar auto/moto', icon:icons.auto},
      {id:'retiro', label:'Ahorro para fondo de retiro', icon:icons.retiro},
      {id:'viaje', label:'Viajes o vacaciones', icon:icons.viaje},
      {id:'boda', label:'Casamiento o celebración', icon:icons.boda},
      {id:'educ', label:'Educación (carrera/posgrado/hijos)', icon:icons.educ},
      {id:'negocio', label:'Emprendimiento/negocio', icon:icons.negocio},
      {id:'emergencia', label:'Fondo de emergencia', icon:icons.emergencia},
      {id:'donaciones', label:'Donaciones o causas sociales', icon:icons.donaciones},
      {id:'familiar', label:'Fondo familiar/comunitario', icon:icons.familiar},
    ];

    const dd = document.getElementById('goalDropdown');
    const trigger = document.getElementById('goalTrigger');
    const triggerText = document.getElementById('goalTriggerText');
    const menu = document.getElementById('goalMenu');
    const hidden = document.getElementById('goalHidden');

    let focusedIndex = -1;

    function renderMenu(selectedId=null){
      menu.innerHTML='';
      GOALS.forEach((g,i)=>{
        const opt=document.createElement('div');
        opt.className='goal-option';
        opt.setAttribute('role','option');
        opt.dataset.id=g.id;
        opt.setAttribute('aria-selected', g.id===selectedId ? 'true' : 'false');
        opt.innerHTML=`
          <span class="goal-option__check" aria-hidden="true">
            <svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>
          </span>
          <span class="goal-option__icon" aria-hidden="true">${g.icon}</span>
          <span class="goal-option__text">${g.label}</span>
        `;
        opt.addEventListener('click', ()=>selectOption(i));
        opt.addEventListener('mousemove', ()=>{ focusedIndex=i; highlight(); });
        menu.appendChild(opt);
      });
    }
    renderMenu();

    function openMenu(){
      menu.classList.add('open');
      trigger.setAttribute('aria-expanded','true');
      menu.focus({preventScroll:true});
      highlight();
      document.addEventListener('click', outsideClose, { once:true });
    }
    function closeMenu(){
      menu.classList.remove('open');
      trigger.setAttribute('aria-expanded','false');
      focusedIndex = -1;
    }
    function outsideClose(e){ if(!dd.contains(e.target)) closeMenu(); else document.addEventListener('click', outsideClose, { once:true }); }

    function highlight(){
      const opts=[...menu.querySelectorAll('.goal-option')];
      opts.forEach((el,ix)=> el.classList.toggle('hover', ix===focusedIndex));
      if(opts[focusedIndex]) opts[focusedIndex].scrollIntoView({block:'nearest'});
    }

   function selectOption(idx){
    const g = GOALS[idx];

    // Actualizar atributos aria-selected
    menu.querySelectorAll('.goal-option').forEach(el=>{
        el.setAttribute('aria-selected', el.dataset.id===g.id ? 'true' : 'false');
    });

    // **Actualizar texto del trigger**
    triggerText.textContent = g.label;

    // **Opcional: guardar en input oculto para formularios**
    if (hidden) hidden.value = g.id;

    closeMenu();
}

    trigger.addEventListener('click', ()=> menu.classList.contains('open') ? closeMenu() : openMenu());
    trigger.addEventListener('keydown', e=>{
      if(e.key==='ArrowDown' || e.key==='Enter' || e.key===' '){ e.preventDefault(); openMenu(); }
    });
    menu.addEventListener('keydown', e=>{
      if(e.key==='Escape'){ e.preventDefault(); closeMenu(); trigger.focus(); return; }
      if(e.key==='ArrowDown'){ e.preventDefault(); focusedIndex=Math.min(focusedIndex+1, GOALS.length-1); highlight(); }
      if(e.key==='ArrowUp'){ e.preventDefault(); focusedIndex=Math.max(focusedIndex-1, 0); highlight(); }
      if(e.key==='Enter'){ e.preventDefault(); selectOption(focusedIndex); trigger.focus(); }
    });


//BOTON VOLVER
/* -------- Botón volver en modal con FontAwesome -------- */
const goalBackBtn = document.createElement('button');
goalBackBtn.className = 'goal-back-btn';
goalBackBtn.title = 'Volver';
goalBackBtn.innerHTML = '<i class="fa-solid fa-arrow-left"></i>'; // Icono de FontAwesome
goalModal.prepend(goalBackBtn);

goalBackBtn.addEventListener('click', () => {
  goalModal.style.display = 'none';
  chooser.style.display = 'flex';
    document.getElementById('resultados').style.display = 'none';
    goalBackBtn.addEventListener('click', () => {
  goalModal.style.display = 'none';
  chooser.style.display = 'flex';
    document.getElementById('resultados').style.display = 'none';

});

});







function mostrarErrorSwal(mensaje) {
    Swal.fire({
        icon: 'error',
        title: 'Error',
        text: mensaje,
        background: 'var(--card-bg)',  
        color: 'var(--label)',               // Color del texto
        confirmButtonColor: 'var(--accent)',// Color del botón
        customClass: {
            title: 'swal-title',            // clases personalizadas para título
            content: 'swal-text',           // para el texto
            confirmButton: 'swal-btn'       // para el botón
        }
    });
}

let selectedGoalId = null;

function manejarSubmit(formId) {
    
   
    let campos = [];
    let mapping = {};

    if (formId === 'goalModal') {
        campos = ['goalTarget', 'goalStart', 'goalMonthly', 'goalInterest'];
        mapping = {
            goalTarget: 'goalTarget',
            goalStart: 'goalStart',
            goalMonthly: 'goalMonthly',
            goalInterest: 'goalInterest'
        };
    } else if (formId === 'savingsModal') {
        campos = ['savingsTarget', 'savingsStart', 'savingsMonthly', 'savingsInterest'];
        // mapear a los nombres que espera calcular_finanzas
        mapping = {
            savingsTarget: 'goalTarget',
            savingsStart: 'goalStart',
            savingsMonthly: 'goalMonthly',
            savingsInterest: 'goalInterest'
        };
    } else {
        console.error('FormId no reconocido');
        return;
    }

    const formData = {};

    for (let id of campos) {
        const input = document.getElementById(id);
        if (!input) {
            mostrarErrorSwal(`No se encontró el input con id ${id}`);
            return;
        }

        const valor = input.value.trim();

        if (!valor) {
            mostrarErrorSwal('Por favor, completa todos los campos antes de continuar.');
            return;
        }

        // Convertir a número si es un input tipo number
        formData[mapping[id]] = input.type === 'number' ? Number(valor) : valor;
    }

    console.log('Datos validados:', formData);
    calcular_finanzas(formData);
}


// Listeners
document.querySelector('#goalModal form').addEventListener('submit', e => {
    e.preventDefault();
    manejarSubmit('goalModal');
});

document.querySelector('#savingsModal form').addEventListener('submit', e => {
    e.preventDefault();
    manejarSubmit('savingsModal');
});



function resetResultados() {
  // Ocultar sección de resultados
  const resultados = document.getElementById('resultados');
  resultados.style.display = 'none';

  // Limpiar los textos de las cards
  document.getElementById('tiempo_para_meta_invirtiendo').textContent = '';
  document.getElementById('tiempo_para_meta_sin_invertir').textContent = '';
  document.getElementById('diferencia_tiempo').textContent = '';
  document.getElementById('diferencia_monto').textContent = '';

  // Destruir el gráfico si existe
  if (graficoInstance) {
    graficoInstance.destroy();
    graficoInstance = null;
  }
}

// Variables para control del modelo 3D
let modelPosition = { x: 0, y: 0, z: 0 };
let modelScale = 1;
let modelRotation = { x: 0, y: 0, z: 0 };

function actualizarModelo3D() {
    const modelViewer = document.querySelector('#imagen_resultados model-viewer');
    if (!modelViewer) return;

    if (selectedGoalId) {
        modelViewer.src = `modelos/${selectedGoalId}`; // selectedGoalId ya incluye ".glb"
        console.log('Modelo 3D actualizado a:', modelViewer.src);
        
        // Configurar rotación lenta cuando el modelo esté cargado
        modelViewer.addEventListener('load', () => {
            modelViewer.autoRotate = true;
            modelViewer.autoRotateDelay = 0;
            modelViewer.rotationPerSecond = '15deg'; // Rotación más lenta
        });
        
        // Resetear controles cuando se carga un nuevo modelo
        resetModelPosition();
    }
}

function resetModelPosition() {
    modelPosition = { x: 0, y: 0, z: 0 };
    modelScale = 1;
    modelRotation = { x: 0, y: 0, z: 0 };
    updateModelTransform();
}

function updateModelTransform() {
    const modelViewer = document.querySelector('#imagen_resultados model-viewer');
    if (!modelViewer) return;
    
    // Aplicar transformaciones al modelo
    const transform = `translate3d(${modelPosition.x}px, ${modelPosition.y}px, ${modelPosition.z}px) scale(${modelScale})`;
    modelViewer.style.transform = transform;
}

function moveModel(direction) {
    const moveAmount = 20;
    if (direction === 'left') {
        modelPosition.x -= moveAmount;
    } else if (direction === 'right') {
        modelPosition.x += moveAmount;
    }
    updateModelTransform();
}

function scaleModel(direction) {
    const scaleAmount = 0.2;
    if (direction === 'up') {
        modelScale = Math.min(modelScale + scaleAmount, 3); // Máximo 3x
    } else if (direction === 'down') {
        modelScale = Math.max(modelScale - scaleAmount, 0.3); // Mínimo 0.3x
    }
    updateModelTransform();
}

function toggleModelRotation() {
    const modelViewer = document.querySelector('#imagen_resultados model-viewer');
    if (!modelViewer) return;
    
    modelViewer.autoRotate = !modelViewer.autoRotate;
    console.log('Rotación del modelo:', modelViewer.autoRotate ? 'Activada' : 'Desactivada');
}


let graficoInstance = null;

function calcular_finanzas(data) {
   
     let selectedOption = document.querySelector('#goalMenu .goal-option[aria-selected="true"]');
    if (selectedOption) {
        selectedGoalId = selectedOption.dataset.id + ".glb";
    } else {
         selectedGoalId = "retiro.glb";
    }
    actualizarModelo3D();

    // Resetear el fondo antes de mostrar resultados
    const stage = document.querySelector('.stage');
    stage.classList.remove('tiles-hidden');
    
    // Restaurar todos los tiles eliminados
    document.querySelectorAll('.tile').forEach(tile => {
        tile.style.display = '';
        tile.classList.remove('selected', 'removing');
        tile.innerHTML = '';
    });

    resetResultados()


     let resultados = document.getElementById('resultados');
    resultados.style.display = 'flex';
    resultados.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const { goalStart, goalMonthly, goalTarget, goalInterest } = data;
  const interesMensual = parseFloat(goalInterest) / 100 / 12;

  // --- Función auxiliar para simular ahorro ---
  function simular(saldoInicial, conInteres) {
    let saldo = saldoInicial;
    let meses = 0;
    while (saldo < goalTarget) {
      saldo += goalMonthly;
      if (conInteres) saldo *= (1 + interesMensual);
      meses++;
    }
    const years = Math.floor(meses / 12);
    const remainingMonths = meses % 12;
    return { saldo, months: meses, years, remainingMonths };
  }

  // --- Simulaciones ---
  const resultInversion = simular(goalStart, true);
  const resultAhorro = simular(goalStart, false);

  // tiempo estimado
  document.getElementById('tiempo_para_meta_invirtiendo').textContent =
    `${resultInversion.years} año(s) y ${resultInversion.remainingMonths} mes(es)`;
  //aporte mensual
    document.getElementById('aporte_mensual').textContent = 
  `${goalMonthly.toLocaleString('es-ES', { style: 'currency', currency: 'USD' })}`;

     document.getElementById('total_recaudado').textContent = 
  `${resultInversion.saldo.toLocaleString('es-ES', { style: 'currency', currency: 'USD' })}`;




document.getElementById('tiempo_para_meta_sin_invertir').textContent =
    `${resultAhorro.years} año(s) y ${resultAhorro.remainingMonths} mes(es)`;

let ahorroTiempoMeses = resultAhorro.months - resultInversion.months;
let ahorroTiempo = `${Math.floor(ahorroTiempoMeses / 12)} año(s) y ${ahorroTiempoMeses % 12} mes(es)`;
document.getElementById('diferencia_tiempo').textContent = ahorroTiempo;

let saldoSinInteresEnTiempoInversion = goalStart;
for (let m = 0; m < resultInversion.months; m++) {
  saldoSinInteresEnTiempoInversion += goalMonthly;
}
let porcentajeMonto = ((resultInversion.saldo - saldoSinInteresEnTiempoInversion) /
                       saldoSinInteresEnTiempoInversion * 100).toFixed(2);
document.getElementById('diferencia_monto').textContent = porcentajeMonto + '%';




  // --- Preparar datos para gráfico (hasta la meta de inversión) ---
  let saldoConInteres = goalStart;
let saldoSinInteres = goalStart;
let anios = [];
let serieConInteres = [];
let serieSinInteres = [];

for (let m = 1; m <= resultInversion.months; m++) {
  saldoSinInteres += goalMonthly;
  saldoConInteres += goalMonthly;
  saldoConInteres *= (1 + interesMensual);

  // Guardar cada mes, o cada 12 meses si quieres menos labels
  if (m % 12 === 0 || m === resultInversion.months) {
    const years = Math.floor(m / 12);
    const remainingMonths = m % 12;
    // Etiqueta: "Año X" si mes 12, o "Año X + Y mes(es)" si no
    const label = remainingMonths === 0 ? `Año ${years}` : `Año ${years} + ${remainingMonths} mes(es)`;
    anios.push(label);
    serieConInteres.push(Math.round(saldoConInteres));
    serieSinInteres.push(Math.round(saldoSinInteres));
  }
}


  // --- Crear gráfico ---
  const ctx = document.getElementById('grafico').getContext('2d');

  const gradInversion = ctx.createLinearGradient(0, 0, 0, 400);
  gradInversion.addColorStop(0, 'rgba(0, 128, 0, 0.4)');
  gradInversion.addColorStop(1, 'rgba(0, 128, 0, 0)');

  const gradAhorro = ctx.createLinearGradient(0, 0, 0, 400);
  gradAhorro.addColorStop(0, 'rgba(255, 99, 132, 0.3)');
  gradAhorro.addColorStop(1, 'rgba(255, 99, 132, 0)');

    graficoInstance = new Chart(ctx, {
  type: 'line',
  data: {
    labels: anios.map(a => `${a}`),
    datasets: [
      {
        label: 'Ahorro sin invertir',
        data: serieSinInteres,
        borderColor: 'lightcoral',
        borderWidth: 2,
        fill: true,
        backgroundColor: gradAhorro,
        borderDash: [3, 3],
        datalabels: {
          color: 'red',
          anchor: 'end',
          align: 'bottom',
          font: { weight: 'bold', size: 12 },
          formatter: value => '$' + value.toLocaleString()
        }
      },
      {
        label: 'Ahorro con inversión',
        data: serieConInteres,
        borderColor: 'green',
        borderWidth: 2,
        fill: true,
        backgroundColor: gradInversion,
        datalabels: {
          color: '#79b80f',
          anchor: 'end',
          align: 'top',
          font: { weight: 'bold', size: 12 },
          formatter: value => '$' + value.toLocaleString()
        }
      }
    ]
  },
  options: {
    responsive: true,
    backgroundColor: 'transparent',
    plugins: { 
      title: { 
        display: true, 
        text: 'Evolución del Ahorro: Invertir vs Ahorrar',
        color: '#ffffff',
        font: {
          size: 16,
          weight: 'bold'
        }
      },
      legend: {
        labels: {
          color: '#ffffff',
          font: {
            size: 14
          }
        }
      },
      tooltip: {
        mode: 'index',
        intersect: false,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#ffffff',
        bodyColor: '#ffffff',
        borderColor: 'rgba(255, 255, 255, 0.2)',
        borderWidth: 1
      }
    },
    interaction: {
      mode: 'index',
      intersect: false
    },
    scales: { 
      y: { 
        beginAtZero: true,
        grid: {
          color: 'rgba(255, 255, 255, 0.1)'
        },
        ticks: {
          color: '#ffffff'
        }
      },
      x: {
        grid: {
          color: 'rgba(255, 255, 255, 0.1)'
        },
        ticks: {
          color: '#ffffff'
        }
      }
    }
  },
  plugins: [ChartDataLabels]
});

}

// --- Datos de prueba ---
const datosPrueba = {
  goalStart: 1000,      // saldo inicial
  goalMonthly: 400,     // ahorro mensual
  goalTarget: 50000,    // meta a alcanzar
  goalInterest: 8       // interés anual en %
};


document.addEventListener("DOMContentLoaded", () => {
  const loader = document.getElementById("loaderOverlay");
  const particlesContainer = document.getElementById("particles");
  const symbols = ["$", "€", "¥", "₿", "+", "-", "×", "÷", "=", "%", "∑", "√", "π"];

  // Crear partículas
  const numParticles = 200;
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  for (let i = 0; i < numParticles; i++) {
    const span = document.createElement("span");
    span.classList.add("particle");
    span.innerText = symbols[Math.floor(Math.random() * symbols.length)];

    const startX = Math.random() * vw;
    const startY = Math.random() * vh;

    const endX = (Math.random() - 0.5) * 200;
    const endY = (Math.random() - 0.5) * 200;

    span.style.left = startX + "px";
    span.style.top = startY + "px";
    span.style.setProperty('--x', `${endX}px`);
    span.style.setProperty('--y', `${endY}px`);
    span.style.setProperty('--scale', (0.5 + Math.random()).toFixed(2));
    span.style.animationDuration = (3 + Math.random() * 3) + "s";
    span.style.animationDelay = Math.random() * 2 + "s";

    particlesContainer.appendChild(span);
  }

  // Event listeners para controles del modelo 3D con teclado
  document.addEventListener('keydown', (e) => {
    // Solo aplicar controles cuando esté visible el modelo 3D
    const resultados = document.getElementById('resultados');
    if (resultados && resultados.style.display === 'flex') {
      switch(e.key) {
        case 'ArrowLeft':
          e.preventDefault();
          moveModel('left');
          break;
        case 'ArrowRight':
          e.preventDefault();
          moveModel('right');
          break;
        case '+':
        case '=':
          e.preventDefault();
          scaleModel('up');
          break;
        case '-':
          e.preventDefault();
          scaleModel('down');
          break;
        case 'r':
        case 'R':
          e.preventDefault();
          resetModelPosition();
          break;
        case 'p':
        case 'P':
          e.preventDefault();
          toggleModelRotation();
          break;
      }
    }
  });

  // Funcionalidad del popover para rentabilidad anual
  function setupPopover(inputId, popoverId) {
    const input = document.getElementById(inputId);
    const popover = document.getElementById(popoverId);
    
    if (!input || !popover) return;
    
    let timeoutId;
    
    input.addEventListener('focus', () => {
      clearTimeout(timeoutId);
      popover.classList.add('show');
    });
    
    input.addEventListener('blur', () => {
      timeoutId = setTimeout(() => {
        popover.classList.remove('show');
      }, 200);
    });
    
    // Cerrar popover al hacer clic fuera
    document.addEventListener('click', (e) => {
      if (!input.contains(e.target) && !popover.contains(e.target)) {
        popover.classList.remove('show');
      }
    });
  }
  
  // Configurar popovers
  setupPopover('goalInterest', 'goalInterestPopover');
  setupPopover('savingsInterest', 'savingsInterestPopover');

  // Cuando la página haya cargado completamente
  window.addEventListener("load", () => {
    setTimeout(() => {
      loader.classList.add("hidden");  // ocultar loader
      document.body.classList.add("loaded"); // mostrar contenido
    }, 2000); // tiempo que quieras mostrar el loader
  });
});
