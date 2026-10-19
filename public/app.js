




let activeDS = 'bst';
let simulationSteps = [];
let currentStepIndex = -1;
let isPlaying = false;
let playInterval = null;
let speed = 800; 


let bstRoot = null;
let tree23Root = null;
let tree234Root = null;
let bplusRoot = null;
let bplusOrder = 3;
let avlRoot = null;
let rbRoot = null;
let hashTable = Array(6).fill(null);
let trieRoot = { id: 'trie-root', char: '', isEnd: false, children: {} };
let patriciaRoot = { id: 'patricia-root', val: '', isEnd: false, isRoot: true, children: {} };
let singlyList = []; 
let doublyList = []; 
let listArray = [];  
let arrayCapacity = 6;


let zoomScale = 1.0;
let panX = 0;
let panY = 0;
let isPanning = false;
let panStartX = 0;
let panStartY = 0;


let isDraggingNode = null; 
let dragOffset = { x: 0, y: 0 };
let isDraggingLink = null; 




let svgCanvas, canvasContainer, viewport;
let dsSelector, insertVal, searchVal, btnInsert, btnSearch, btnClearDS;
let deleteVal, btnDelete, updateOldVal, updateNewVal, btnUpdate, bplusOrderSelect, bplusOrderGroup;
let standardOps, customOps, nodeNameInput, nodeValueInput, nodePointersInput, btnCreateNode, customScriptInput, btnRunScript;
let pseudocodeDisplay, callStack, variablesTable;
let btnStepPrev, btnPlay, btnStepNext, btnRestart, speedSlider, speedValue, currentStepSpan, totalStepsSpan, progressBarFill, explanationText;



// Initialize app immediately since this script is loaded dynamically by React after DOM is ready
setTimeout(() => {
    bindDOMElements();
    setupEventListeners();
    changeDS(activeDS);
    resetSimulation();
}, 100);

function bindDOMElements() {
    svgCanvas = document.getElementById('svg-canvas');
    canvasContainer = document.getElementById('canvas-container');
    viewport = document.getElementById('viewport');
    
    dsSelector = document.getElementById('ds-selector');
    insertVal = document.getElementById('insert-val');
    searchVal = document.getElementById('search-val');
    btnInsert = document.getElementById('btn-insert');
    btnSearch = document.getElementById('btn-search');
    btnClearDS = document.getElementById('btn-clear-ds');

    deleteVal = document.getElementById('delete-val');
    btnDelete = document.getElementById('btn-delete');
    updateOldVal = document.getElementById('update-old-val');
    updateNewVal = document.getElementById('update-new-val');
    btnUpdate = document.getElementById('btn-update');
    bplusOrderSelect = document.getElementById('bplus-order-select');
    bplusOrderGroup = document.getElementById('bplus-order-group');
    
    standardOps = document.getElementById('standard-ops');
    customOps = document.getElementById('custom-ops');
    nodeNameInput = document.getElementById('node-name');
    nodeValueInput = document.getElementById('node-value');
    nodePointersInput = document.getElementById('node-pointers');
    btnCreateNode = document.getElementById('btn-create-node');
    customScriptInput = document.getElementById('custom-script');
    btnRunScript = document.getElementById('btn-run-script');
    
    pseudocodeDisplay = document.getElementById('pseudocode-display');
    callStack = document.getElementById('call-stack');
    variablesTable = document.getElementById('variables-table-body');
    
    btnStepPrev = document.getElementById('btn-step-prev');
    btnPlay = document.getElementById('btn-play');
    btnStepNext = document.getElementById('btn-step-next');
    btnRestart = document.getElementById('btn-restart');
    speedSlider = document.getElementById('speed-slider');
    speedValue = document.getElementById('speed-value');
    currentStepSpan = document.getElementById('current-step-index');
    totalStepsSpan = document.getElementById('total-steps-count');
    progressBarFill = document.getElementById('progress-bar-fill');
    explanationText = document.getElementById('explanation-text');
}

function setupEventListeners() {
    
    dsSelector.addEventListener('change', (e) => {
        changeDS(e.target.value);
    });

    
    btnInsert.addEventListener('click', handleInsert);
    insertVal.addEventListener('keydown', (e) => { if (e.key === 'Enter') handleInsert(); });
    btnSearch.addEventListener('click', handleSearch);
    searchVal.addEventListener('keydown', (e) => { if (e.key === 'Enter') handleSearch(); });
    btnClearDS.addEventListener('click', handleClearDS);

    if (btnDelete) {
        btnDelete.addEventListener('click', handleDelete);
    }
    if (deleteVal) {
        deleteVal.addEventListener('keydown', (e) => { if (e.key === 'Enter') handleDelete(); });
    }
    if (btnUpdate) {
        btnUpdate.addEventListener('click', handleUpdate);
    }
    if (updateNewVal) {
        updateNewVal.addEventListener('keydown', (e) => { if (e.key === 'Enter') handleUpdate(); });
    }
    if (bplusOrderSelect) {
        bplusOrderSelect.addEventListener('change', (e) => {
            bplusOrder = parseInt(e.target.value) || 3;
            if (activeDS === 'bplus') {
                handleClearDS();
            }
        });
    }

    
    btnPlay.addEventListener('click', togglePlay);
    btnStepPrev.addEventListener('click', stepBackward);
    btnStepNext.addEventListener('click', stepForward);
    btnRestart.addEventListener('click', restartSimulation);
    
    speedSlider.addEventListener('input', (e) => {
        speed = parseInt(e.target.value);
        speedValue.textContent = `${speed}ms`;
        if (isPlaying) {
            pause();
            play();
        }
    });

    
    viewport.addEventListener('mousedown', handleViewportMouseDown);
    window.addEventListener('mousemove', handleViewportMouseMove);
    window.addEventListener('mouseup', handleViewportMouseUp);
    viewport.addEventListener('wheel', handleViewportWheel);

    document.getElementById('btn-zoom-in').addEventListener('click', () => zoom(0.1));
    document.getElementById('btn-zoom-out').addEventListener('click', () => zoom(-0.1));
    document.getElementById('btn-zoom-fit').addEventListener('click', resetZoomAndPan);

    
    btnCreateNode.addEventListener('click', handleCreateCustomNode);
    btnRunScript.addEventListener('click', handleRunCustomScript);

    
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById(btn.dataset.tab).classList.add('active');
        });
    });
}







function handleInsert() {
    let val = insertVal.value.trim();
    if (val === '') return;
    insertVal.value = '';
    pause();

    let result;
    if (activeDS === 'bst') {
        let numericVal = parseInt(val);
        if (isNaN(numericVal)) return alert("BST suporta apenas números no simulador!");
        result = BSTSimulator.getInsertionSteps(bstRoot, numericVal);
        bstRoot = result.finalTree;
    } else if (activeDS === 'avl') {
        let numericVal = parseInt(val);
        if (isNaN(numericVal)) return alert("AVL suporta apenas números no simulador!");
        result = AVLSimulator.getInsertionSteps(avlRoot, numericVal);
        avlRoot = result.finalTree;
    } else if (activeDS === 'rb') {
        let numericVal = parseInt(val);
        if (isNaN(numericVal)) return alert("RB suporta apenas números no simulador!");
        result = RBSimulator.getInsertionSteps(rbRoot, numericVal); 
        rbRoot = result.finalTree;
    } else if (activeDS === 'tree23') {
        let numericVal = parseInt(val);
        if (isNaN(numericVal)) return alert("2-3 Tree suporta apenas números no simulador!");
        result = BTreeSimulator.getInsertionSteps(tree23Root, numericVal, 3);
        tree23Root = result.finalTree;
    } else if (activeDS === 'tree234') {
        let numericVal = parseInt(val);
        if (isNaN(numericVal)) return alert("2-3-4 Tree suporta apenas números no simulador!");
        result = BTreeSimulator.getInsertionSteps(tree234Root, numericVal, 4);
        tree234Root = result.finalTree;
    } else if (activeDS === 'htbl') {
        result = HashTableSimulator.getInsertionSteps(hashTable, val, 6);
    } else if (activeDS === 'trie') {
        result = TrieSimulator.getInsertionSteps(trieRoot, val);
        trieRoot = result.finalTree;
    } else if (activeDS === 'patricia') {
        result = PatriciaTrieSimulator.getInsertionSteps(patriciaRoot, val);
        patriciaRoot = result.finalTree;
    } else if (activeDS === 'll') {
        result = SinglyLinkedListSimulator.getInsertionSteps(singlyList, val);
        singlyList = result.finalList;
    } else if (activeDS === 'dll') {
        result = DoublyLinkedListSimulator.getInsertionSteps(doublyList, val);
        doublyList = result.finalList;
    } else if (activeDS === 'lista') {
        result = ListArraySimulator.getInsertionSteps(listArray, val, arrayCapacity);
        listArray = result.finalList;
    } else {
        return;
    }

    if (result && result.steps) {
        simulationSteps = result.steps;
        currentStepIndex = 0;
        applyStep(0);
    }
}

function handleSearch() {
    let val = searchVal.value.trim();
    if (val === '') return;
    searchVal.value = '';
    pause();

    let result;
    if (activeDS === 'bst') {
        let numericVal = parseInt(val);
        if (isNaN(numericVal)) return alert("BST suporta apenas números no simulador!");
        result = BSTSimulator.getSearchSteps(bstRoot, numericVal);
    } else if (activeDS === 'avl') {
        let numericVal = parseInt(val);
        if (isNaN(numericVal)) return alert("AVL suporta apenas números no simulador!");
        result = AVLSimulator.getSearchSteps(avlRoot, numericVal);
    } else if (activeDS === 'rb') {
        let numericVal = parseInt(val);
        if (isNaN(numericVal)) return alert("RB suporta apenas números no simulador!");
        result = RBSimulator.getSearchSteps(rbRoot, numericVal);
    } else if (activeDS === 'tree23') {
        let numericVal = parseInt(val);
        if (isNaN(numericVal)) return alert("2-3 Tree suporta apenas números no simulador!");
        result = BTreeSimulator.getSearchSteps(tree23Root, numericVal, 3);
    } else if (activeDS === 'tree234') {
        let numericVal = parseInt(val);
        if (isNaN(numericVal)) return alert("2-3-4 Tree suporta apenas números no simulador!");
        result = BTreeSimulator.getSearchSteps(tree234Root, numericVal, 4);
    } else if (activeDS === 'htbl') {
        result = HashTableSimulator.getSearchSteps(hashTable, val, 6);
    } else if (activeDS === 'trie') {
        result = TrieSimulator.getSearchSteps(trieRoot, val);
    } else if (activeDS === 'patricia') {
        result = PatriciaTrieSimulator.getSearchSteps(patriciaRoot, val);
    } else if (activeDS === 'll') {
        result = SinglyLinkedListSimulator.getSearchSteps(singlyList, val);
    } else if (activeDS === 'dll') {
        result = DoublyLinkedListSimulator.getSearchSteps(doublyList, val);
    } else if (activeDS === 'lista') {
        result = ListArraySimulator.getSearchSteps(listArray, val);
    } else {
        alert("Busca não suportada to esta estrutura.");
        return;
    }

    if (result && result.steps) {
        simulationSteps = result.steps;
        currentStepIndex = 0;
        applyStep(0);
    }
}

function resetSimulation() {
    simulationSteps = [];
    currentStepIndex = -1;
    isPlaying = false;
    if (playInterval) clearInterval(playInterval);
    updatePlaybackUI();
    explanationText.textContent = 'Aguardando operação...';
    callStack.innerHTML = '<div class="stack-frame empty-stack">Empty stack</div>';
    variablesTable.innerHTML = '<tr class="empty-row"><td colspan="2">Nenhuma variável ativa</td></tr>';
}

function updatePseudocode(codeArray) {
    pseudocodeDisplay.innerHTML = '';
    if (!codeArray || codeArray.length === 0) {
        pseudocodeDisplay.innerHTML = '<div class="code-line text-dim">Sem pseudocódigo to esta estrutura.</div>';
        return;
    }
    codeArray.forEach((line, index) => {
        let div = document.createElement('div');
        div.className = 'code-line';
        div.id = `code-line-${index}`;
        let indentMatch = line.match(/^\s*/);
        let indent = indentMatch ? indentMatch[0].length : 0;
        div.innerHTML = '&nbsp;'.repeat(indent) + line.trim();
        pseudocodeDisplay.appendChild(div);
    });
}

function loadPseudocode(ds) {
    if (ds === 'custom') {
        updatePseudocode([
            "Custom Mode",
            "execute(script_do_usuario)",
            "update_visuals()"
        ]);
        return;
    }
    
    if (ds === 'bst') updatePseudocode(BSTSimulator.pseudocode);
    else if (ds === 'avl') updatePseudocode(AVLSimulator.pseudocode);
    else if (ds === 'rb') updatePseudocode(RBSimulator.pseudocode);
    else if (ds === 'htbl') updatePseudocode(HashTableSimulator.pseudocode);
    else if (ds === 'trie') updatePseudocode(TrieSimulator.pseudocode);
    else if (ds === 'patricia') updatePseudocode(PatriciaTrieSimulator.pseudocode);
    else if (ds === 'll') updatePseudocode(SinglyLinkedListSimulator.pseudocode);
    else if (ds === 'dll') updatePseudocode(DoublyLinkedListSimulator.pseudocode);
    else if (ds === 'lista') updatePseudocode(ListArraySimulator.pseudocode);
    else if (ds === 'tree23' || ds === 'tree234') updatePseudocode(BTreeSimulator.pseudocode);
    else updatePseudocode([]);
}


function changeDS(newDS) {
    activeDS = newDS;
    pause();
    
    if (activeDS === 'custom') {
        standardOps.classList.add('hidden');
        customOps.classList.remove('hidden');
        CustomDSManager.init();
    } else {
        standardOps.classList.remove('hidden');
        customOps.classList.add('hidden');
    }

    if (bplusOrderGroup) {
        if (activeDS === 'bplus') bplusOrderGroup.classList.remove('hidden');
        else bplusOrderGroup.classList.add('hidden');
    }

    
    let searchGroup = document.querySelector('.search-group');
    if (activeDS !== 'custom') {
        searchGroup.classList.remove('hidden');
    } else {
        searchGroup.classList.add('hidden');
    }

    loadPseudocode(activeDS);
    resetSimulation();
    
    
    let emptyLayout = { nodes: [], links: [] };
    if (activeDS === 'custom') emptyLayout = CustomDSManager.getVisualLayout();
    else if (activeDS === 'htbl') emptyLayout = HashTableSimulator.getLayout(hashTable, 6);
    else if (activeDS === 'lista') emptyLayout = ListArraySimulator.getLayout(listArray, arrayCapacity);
    else if (activeDS === 'll') emptyLayout = SinglyLinkedListSimulator.getLayout(singlyList);
    else if (activeDS === 'dll') emptyLayout = DoublyLinkedListSimulator.getLayout(doublyList);
    else if (activeDS === 'bst') emptyLayout = getTreeLayout(bstRoot);
    else if (activeDS === 'avl') emptyLayout = getTreeLayout(avlRoot);
    else if (activeDS === 'rb') emptyLayout = getTreeLayout(rbRoot);
    else if (activeDS === 'trie') emptyLayout = TrieSimulator.getLayout(trieRoot, 400, 80, 800);
    else if (activeDS === 'patricia') emptyLayout = PatriciaTrieSimulator.getLayout(patriciaRoot, 400, 80, 1200);
    else if (activeDS === 'tree23') emptyLayout = BTreeSimulator.getLayout(tree23Root, 400, 80, 800);
    else if (activeDS === 'tree234') emptyLayout = BTreeSimulator.getLayout(tree234Root, 400, 80, 800);
    else if (activeDS === 'bplus') emptyLayout = BPlusTreeSimulator.getLayout(bplusRoot, 400, 80);
    
    renderLayout(emptyLayout);
}

function handleInsert() {
    let val = insertVal.value.trim();
    if (val === '') return;
    insertVal.value = '';
    pause();

    let result;
    if (activeDS === 'bst') {
        let numericVal = parseInt(val);
        if (isNaN(numericVal)) return alert("BST suporta apenas números!");
        result = BSTSimulator.getInsertionSteps(bstRoot, numericVal);
        bstRoot = result.finalTree;
    } else if (activeDS === 'avl') {
        let numericVal = parseInt(val);
        if (isNaN(numericVal)) return alert("AVL suporta apenas números!");
        result = AVLSimulator.getInsertionSteps(avlRoot, numericVal);
        avlRoot = result.finalTree;
    } else if (activeDS === 'rb') {
        let numericVal = parseInt(val);
        if (isNaN(numericVal)) return alert("RB suporta apenas números!");
        result = RBSimulator.getInsertionSteps(rbRoot, numericVal);
        rbRoot = result.finalTree;
    } else if (activeDS === 'htbl') {
        result = HashTableSimulator.getInsertionSteps(hashTable, val, 6);
        hashTable = result.finalTable;
    } else if (activeDS === 'trie') {
        result = TrieSimulator.getInsertionSteps(trieRoot, val);
        trieRoot = result.finalTree;
    } else if (activeDS === 'patricia') {
        result = PatriciaTrieSimulator.getInsertionSteps(patriciaRoot, val);
        patriciaRoot = result.finalTree;
    } else if (activeDS === 'll') {
        result = SinglyLinkedListSimulator.getInsertionSteps(singlyList, val);
        singlyList = result.finalList;
    } else if (activeDS === 'dll') {
        result = DoublyLinkedListSimulator.getInsertionSteps(doublyList, val);
        doublyList = result.finalList;
    } else if (activeDS === 'lista') {
        result = ListArraySimulator.getInsertionSteps(listArray, val, arrayCapacity);
        listArray = result.finalList;
    } else if (activeDS === 'tree23') {
        let numericVal = parseInt(val);
        if (isNaN(numericVal)) return alert("2-3 Tree suporta apenas números!");
        result = BTreeSimulator.getInsertionSteps(tree23Root, numericVal, 3);
        tree23Root = result.finalTree;
    } else if (activeDS === 'tree234') {
        let numericVal = parseInt(val);
        if (isNaN(numericVal)) return alert("2-3-4 Tree suporta apenas números!");
        result = BTreeSimulator.getInsertionSteps(tree234Root, numericVal, 4);
        tree234Root = result.finalTree;
    } else if (activeDS === 'bplus') {
        updatePseudocode(BPlusTreeSimulator.insertPseudocode);
        let numericVal = parseInt(val);
        if (isNaN(numericVal)) return alert("Árvore B+ suporta apenas números!");
        result = BPlusTreeSimulator.getInsertionSteps(bplusRoot, numericVal, bplusOrder);
        bplusRoot = result.finalTree;
    }

    if (result && result.steps) {
        simulationSteps = result.steps;
        currentStepIndex = 0;
        applyStep(0);
        play();
    }
}

function handleSearch() {
    let val = searchVal.value.trim();
    if (val === '') return;
    searchVal.value = '';
    pause();

    let result;
    if (activeDS === 'bst') {
        let numericVal = parseInt(val);
        if (isNaN(numericVal)) return alert("BST suporta apenas números!");
        result = BSTSimulator.getSearchSteps(bstRoot, numericVal);
    } else if (activeDS === 'avl') {
        let numericVal = parseInt(val);
        if (isNaN(numericVal)) return alert("AVL suporta apenas números!");
        result = AVLSimulator.getSearchSteps(avlRoot, numericVal);
    } else if (activeDS === 'rb') {
        let numericVal = parseInt(val);
        if (isNaN(numericVal)) return alert("RB suporta apenas números!");
        result = RBSimulator.getSearchSteps(rbRoot, numericVal);
    } else if (activeDS === 'htbl') {
        result = HashTableSimulator.getSearchSteps(hashTable, val, 6);
    } else if (activeDS === 'trie') {
        result = TrieSimulator.getSearchSteps(trieRoot, val);
    } else if (activeDS === 'patricia') {
        result = PatriciaTrieSimulator.getSearchSteps(patriciaRoot, val);
    } else if (activeDS === 'll') {
        result = SinglyLinkedListSimulator.getSearchSteps(singlyList, val);
    } else if (activeDS === 'dll') {
        result = DoublyLinkedListSimulator.getSearchSteps(doublyList, val);
    } else if (activeDS === 'lista') {
        result = ListArraySimulator.getSearchSteps(listArray, val);
    } else if (activeDS === 'tree23') {
        let numericVal = parseInt(val);
        if (isNaN(numericVal)) return alert("2-3 Tree suporta apenas números!");
        result = BTreeSimulator.getSearchSteps(tree23Root, numericVal, 3);
    } else if (activeDS === 'tree234') {
        let numericVal = parseInt(val);
        if (isNaN(numericVal)) return alert("2-3-4 Tree suporta apenas números!");
        result = BTreeSimulator.getSearchSteps(tree234Root, numericVal, 4);
    } else if (activeDS === 'bplus') {
        updatePseudocode(BPlusTreeSimulator.searchPseudocode);
        let numericVal = parseInt(val);
        if (isNaN(numericVal)) return alert("Árvore B+ suporta apenas números!");
        result = BPlusTreeSimulator.getSearchSteps(bplusRoot, numericVal, bplusOrder);
    } else {
        return;
    }

    if (result && result.steps) {
        simulationSteps = result.steps;
        currentStepIndex = 0;
        applyStep(0);
        play();
    }
}

function handleDelete() {
    let val = deleteVal ? deleteVal.value.trim() : '';
    if (val === '') return;
    deleteVal.value = '';
    pause();

    let result;
    if (activeDS === 'bplus') {
        updatePseudocode(BPlusTreeSimulator.deletePseudocode);
        let numericVal = parseInt(val);
        if (isNaN(numericVal)) return alert("Árvore B+ suporta apenas números!");
        result = BPlusTreeSimulator.getDeletionSteps(bplusRoot, numericVal, bplusOrder);
        bplusRoot = result.finalTree;
    } else {
        return alert("Visualização detalhada de remoção passo a passo implementada para Árvore B+!");
    }

    if (result && result.steps) {
        simulationSteps = result.steps;
        currentStepIndex = 0;
        applyStep(0);
        play();
    }
}

function handleUpdate() {
    let oldV = updateOldVal ? updateOldVal.value.trim() : '';
    let newV = updateNewVal ? updateNewVal.value.trim() : '';
    if (oldV === '' || newV === '') return;
    updateOldVal.value = '';
    updateNewVal.value = '';
    pause();

    let result;
    if (activeDS === 'bplus') {
        updatePseudocode(BPlusTreeSimulator.updatePseudocode);
        let oldNum = parseInt(oldV);
        let newNum = parseInt(newV);
        if (isNaN(oldNum) || isNaN(newNum)) return alert("Árvore B+ suporta apenas números!");
        result = BPlusTreeSimulator.getUpdateSteps(bplusRoot, oldNum, newNum, bplusOrder);
        bplusRoot = result.finalTree;
    } else {
        return alert("Visualização detalhada de atualização passo a passo implementada para Árvore B+!");
    }

    if (result && result.steps) {
        simulationSteps = result.steps;
        currentStepIndex = 0;
        applyStep(0);
        play();
    }
}

function handleClearDS() {
    pause();
    if (activeDS === 'bst') bstRoot = null;
    else if (activeDS === 'avl') avlRoot = null;
    else if (activeDS === 'rb') rbRoot = null;
    else if (activeDS === 'tree23') tree23Root = null;
    else if (activeDS === 'tree234') tree234Root = null;
    else if (activeDS === 'bplus') bplusRoot = null;
    else if (activeDS === 'htbl') hashTable = Array(6).fill(null);
    else if (activeDS === 'trie') trieRoot = { id: 'trie-root', char: '', isEnd: false, children: {} };
    else if (activeDS === 'patricia') patriciaRoot = { id: 'patricia-root', val: '', isEnd: false, isRoot: true, children: {} };
    else if (activeDS === 'll') singlyList = [];
    else if (activeDS === 'dll') doublyList = [];
    else if (activeDS === 'lista') { listArray = []; arrayCapacity = 6; }
    else if (activeDS === 'custom') {
        CustomDSManager.nodes = [];
        CustomDSManager.variables = {};
        CustomDSManager.links = [];
        CustomDSManager.init();
    }
    
    resetSimulation();
    changeDS(activeDS);
}

function resetSimulation() {
    pause();
    simulationSteps = [];
    currentStepIndex = -1;
    updatePlaybackUI();
    explanationText.textContent = 'Aguardando ação...';
    callStack.innerHTML = '<div class="stack-frame empty-stack">Empty stack</div>';
    variablesTable.innerHTML = '<tr class="empty-row"><td colspan="2">Nenhuma variável ativa</td></tr>';
}

function loadPseudocode(ds) {
    let lines = [];
    if (ds === 'custom') lines = [];
    else if (ds === 'bst') lines = BSTSimulator.pseudocode;
    else if (ds === 'avl') lines = AVLSimulator.pseudocode;
    else if (ds === 'rb') lines = RBSimulator.pseudocode;
    else if (ds === 'htbl') lines = HashTableSimulator.pseudocode;
    else if (ds === 'trie') lines = TrieSimulator.pseudocode;
    else if (ds === 'patricia') lines = PatriciaTrieSimulator.pseudocode;
    else if (ds === 'll') lines = SinglyLinkedListSimulator.pseudocode;
    else if (ds === 'dll') lines = DoublyLinkedListSimulator.pseudocode;
    else if (ds === 'lista') lines = ListArraySimulator.pseudocode;
    else if (ds === 'tree23' || ds === 'tree234') lines = BTreeSimulator.pseudocode;
    else if (ds === 'bplus') lines = BPlusTreeSimulator.insertPseudocode;

    pseudocodeDisplay.innerHTML = '';
    lines.forEach((line, index) => {
        let div = document.createElement('div');
        div.className = 'code-line';
        div.id = 'code-line-' + index;
        div.textContent = line;
        pseudocodeDisplay.appendChild(div);
    });
}

function updatePseudocode(lines) {
    pseudocodeDisplay.innerHTML = '';
    lines.forEach((line, index) => {
        let div = document.createElement('div');
        div.className = 'code-line';
        div.id = 'code-line-' + index;
        div.textContent = line;
        pseudocodeDisplay.appendChild(div);
    });
}


function handleCreateCustomNode() {
    let name = nodeNameInput.value.trim();
    let val = nodeValueInput.value.trim();
    let ptrs = nodePointersInput.value.split(',').map(x => x.trim()).filter(x => x !== '');

    if (!name || !val) {
        alert('Por favor, informe o nome e valor do node!');
        return;
    }

    nodeNameInput.value = '';
    nodeValueInput.value = '';
    nodePointersInput.value = '';

    CustomDSManager.addNode(name, val, ptrs, 300 + Math.random()*50, 200 + Math.random()*50);
    renderLayout(CustomDSManager.getVisualLayout());
    explanationText.textContent = `Node '${name}' criado. Arraste as conexões do terminal to interligar.`;
}

function handleRunCustomScript() {
    let script = customScriptInput.value;
    if (script.trim() === '') return;

    pause();
    loadPseudocode('custom');

    let res = CustomDSManager.compileScript(script);
    if (res && res.steps && res.steps.length > 0) {
        simulationSteps = res.steps;
        currentStepIndex = 0;
        applyStep(0);
        play();
    }
}






function applyStep(index) {
    if (index < 0 || index >= simulationSteps.length) return;
    
    let step = simulationSteps[index];

    
    document.querySelectorAll('.code-line').forEach(el => el.classList.remove('active-line'));
    let activeLineSpan = document.getElementById(`code-line-${step.pseudocodeLine}`);
    if (activeLineSpan) {
        activeLineSpan.classList.add('active-line');
        activeLineSpan.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }

    
    renderLayout(step.layout);

    
    explanationText.textContent = step.explanation;

    
    callStack.innerHTML = '';
    if (step.callStack && step.callStack.length > 0) {
        step.callStack.forEach(frame => {
            let frameDiv = document.createElement('div');
            frameDiv.className = 'stack-frame';
            frameDiv.textContent = frame;
            callStack.appendChild(frameDiv);
        });
    } else {
        callStack.innerHTML = '<div class="stack-frame empty-stack">Empty stack</div>';
    }

    
    variablesTable.innerHTML = '';
    let varNames = Object.keys(step.variables || {});
    if (varNames.length > 0) {
        varNames.forEach(varName => {
            let row = document.createElement('tr');
            
            let nameTd = document.createElement('td');
            nameTd.className = 'var-name';
            nameTd.textContent = varName;
            
            let valTd = document.createElement('td');
            valTd.className = 'var-value';
            valTd.textContent = step.variables[varName];
            
            row.appendChild(nameTd);
            row.appendChild(valTd);
            variablesTable.appendChild(row);
        });
    } else {
        variablesTable.innerHTML = '<tr class="empty-row"><td colspan="2">Nenhuma variável ativa</td></tr>';
    }

    updatePlaybackUI();
}

function updatePlaybackUI() {
    currentStepSpan.textContent = simulationSteps.length > 0 ? currentStepIndex + 1 : 0;
    totalStepsSpan.textContent = simulationSteps.length;
    
    if (simulationSteps.length > 0) {
        let percent = ((currentStepIndex + 1) / simulationSteps.length) * 100;
        progressBarFill.style.width = `${percent}%`;
    } else {
        progressBarFill.style.width = '0%';
    }

    
    let playBtn = document.getElementById('btn-play');
    if (isPlaying) {
        playBtn.innerHTML = '<i data-lucide="pause" id="play-icon"></i>';
    } else {
        playBtn.innerHTML = '<i data-lucide="play" id="play-icon"></i>';
    }
    lucide.createIcons({ root: playBtn });
}

function togglePlay() {
    if (isPlaying) pause();
    else play();
}

function play() {
    if (simulationSteps.length === 0) return;
    isPlaying = true;
    updatePlaybackUI();

    playInterval = setInterval(() => {
        if (currentStepIndex < simulationSteps.length - 1) {
            stepForward();
        } else {
            pause();
        }
    }, speed);
}

function pause() {
    isPlaying = false;
    if (playInterval) clearInterval(playInterval);
    updatePlaybackUI();
}

function stepForward() {
    if (currentStepIndex < simulationSteps.length - 1) {
        currentStepIndex++;
        applyStep(currentStepIndex);
    }
}

function stepBackward() {
    if (currentStepIndex > 0) {
        currentStepIndex--;
        applyStep(currentStepIndex);
    }
}

function restartSimulation() {
    if (simulationSteps.length > 0) {
        pause();
        currentStepIndex = 0;
        applyStep(0);
    }
}





function renderLayout(layout) {
    let renderedIds = new Set();
    renderedIds.add('indicator-line'); 

    
    layout.links.forEach(link => {
        let pathId = link.id;
        renderedIds.add(pathId);
        
        let path = document.getElementById(pathId);
        if (!path) {
            path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            path.setAttribute('id', pathId);
            if (canvasContainer.firstChild) {
                canvasContainer.insertBefore(path, canvasContainer.firstChild);
            } else {
                canvasContainer.appendChild(path);
            }
        }
        
        let fromNode = layout.nodes.find(n => n.id === link.from);
        let toNode = layout.nodes.find(n => n.id === link.to);

        if (!fromNode || !toNode) {
            
            if (link.fromCoords && link.toCoords) {
                let d = getBezierPath(link.fromCoords.x, link.fromCoords.y, link.toCoords.x, link.toCoords.y);
                path.setAttribute('d', d);
            } else {
                return;
            }
        } else {
            
            let fromX = link.fromCoords ? link.fromCoords.x : fromNode.x;
            let fromY = link.fromCoords ? link.fromCoords.y : fromNode.y;
            let toX = link.toCoords ? link.toCoords.x : toNode.x;
            let toY = link.toCoords ? link.toCoords.y : toNode.y;

            if (!link.fromCoords) {
                if (fromNode.type === 'circle') {
                    let angle = Math.atan2(toY - fromY, toX - fromX);
                    fromX = fromX + 22 * Math.cos(angle);
                    fromY = fromY + 22 * Math.sin(angle);
                } else if (fromNode.type !== 'ziviani-node' && fromNode.type !== 'ground') {
                    
                    if (link.styleClass === 'prev-pointer') {
                        fromX = fromNode.x;
                        fromY = fromNode.y + (fromNode.height || 45) / 2;
                    } else {
                        fromX = fromNode.x + (fromNode.width || 70);
                        fromY = fromNode.y + (fromNode.height || 45) / 2;
                    }
                }
            }

            if (!link.toCoords) {
                if (toNode.type === 'circle') {
                    let angle = Math.atan2(toY - fromY, toX - fromX);
                    toX = toX - 22 * Math.cos(angle);
                    toY = toY - 22 * Math.sin(angle);
                } else if (toNode.type === 'ground') {
                    
                    toX = toNode.x;
                    toY = toNode.y;
                } else if (toNode.type !== 'ziviani-node') {
                    
                    if (link.styleClass === 'prev-pointer') {
                        toX = toNode.x + (toNode.width || 75);
                        toY = toNode.y + (toNode.height || 45) / 2;
                    } else {
                        toX = toNode.x;
                        toY = toNode.y + (toNode.height || 45) / 2;
                    }
                }
            }

            let d = getBezierPath(fromX, fromY, toX, toY);
            path.setAttribute('d', d);
        }

        let linkClass = 'pointer-line';
        if (link.highlighted) linkClass += ' highlighted';
        if (link.styleClass) linkClass += ` ${link.styleClass}`;

        path.setAttribute('class', linkClass);

        
        if (link.label) {
            let textId = `label-${link.id}`;
            renderedIds.add(textId);
            
            let text = document.getElementById(textId);
            if (!text) {
                text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
                text.setAttribute('id', textId);
                text.setAttribute('class', 'pointer-text');
                text.setAttribute('text-anchor', 'middle');
                canvasContainer.appendChild(text);
            }
            
            let midCoords = getBezierMidpoint(link.fromCoords || fromNode, link.toCoords || toNode);
            text.setAttribute('x', midCoords.x);
            text.setAttribute('y', midCoords.y - 6);
            text.textContent = link.label;
        }
    });

    
    layout.nodes.forEach(node => {
        let gId = `g-${node.id}`;
        renderedIds.add(gId);
        
        let g = document.getElementById(gId);
        if (!g) {
            g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
            g.setAttribute('class', 'node-group');
            g.setAttribute('id', gId);
            canvasContainer.appendChild(g);
        }
        
        g.setAttribute('transform', `translate(${node.x}, ${node.y})`);
        
        
        g.innerHTML = '';

        
        if (node.type === 'circle') {
            let circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            circle.setAttribute('cx', '0');
            circle.setAttribute('cy', '0');
            circle.setAttribute('r', '20');

            let style = 'node-circle';
            if (node.color) style += ` ${node.color}`;
            if (node.highlighted) style += ' highlighted';
            if (node.isActive) style += ' active';
            if (node.isParent) style += ' parent';
            circle.setAttribute('class', style);

            circle.addEventListener('mousedown', (e) => handleNodeDragStart(e, node));

            g.appendChild(circle);

            
            let text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            text.setAttribute('class', 'node-text');
            text.setAttribute('y', '2');
            text.textContent = node.label;
            g.appendChild(text);

            
            if (node.bf !== undefined) {
                let bfText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
                bfText.setAttribute('class', 'bf-label');
                bfText.setAttribute('y', '-26');
                bfText.textContent = `bf: ${node.bf}`;
                g.appendChild(bfText);
            }

            
            if (node.extraLabel) {
                let tag = document.createElementNS('http://www.w3.org/2000/svg', 'text');
                tag.setAttribute('class', 'node-label-small');
                tag.setAttribute('y', '32');
                tag.textContent = node.extraLabel;
                g.appendChild(tag);
            }
        } 
        
        else if (node.type === 'ground') {
            
            
            
            let stem = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            stem.setAttribute('x1', '0');
            stem.setAttribute('y1', '0');
            stem.setAttribute('x2', '0');
            stem.setAttribute('y2', '10');
            stem.setAttribute('stroke', '#a0aec0');
            stem.setAttribute('stroke-width', '1.8');
            g.appendChild(stem);
            
            
            let l1 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            l1.setAttribute('x1', '-8');
            l1.setAttribute('y1', '10');
            l1.setAttribute('x2', '8');
            l1.setAttribute('y2', '10');
            l1.setAttribute('stroke', '#a0aec0');
            l1.setAttribute('stroke-width', '2');
            g.appendChild(l1);
            
            
            let l2 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            l2.setAttribute('x1', '-5');
            l2.setAttribute('y1', '13');
            l2.setAttribute('x2', '5');
            l2.setAttribute('y2', '13');
            l2.setAttribute('stroke', '#a0aec0');
            l2.setAttribute('stroke-width', '2');
            g.appendChild(l2);
            
            
            let l3 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            l3.setAttribute('x1', '-2');
            l3.setAttribute('y1', '16');
            l3.setAttribute('x2', '2');
            l3.setAttribute('y2', '16');
            l3.setAttribute('stroke', '#a0aec0');
            l3.setAttribute('stroke-width', '2');
            g.appendChild(l3);
        }
        
        else if (node.type === 'ziviani-node') {
            let rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
            rect.setAttribute('x', '0');
            rect.setAttribute('y', '0');
            rect.setAttribute('width', node.width);
            rect.setAttribute('height', node.height);

            let style = 'node-rect ziviani-rect';
            if (node.styleClass) style += ` ${node.styleClass}`;
            if (node.highlighted) style += ' highlighted';
            if (node.isActive) style += ' active';
            rect.setAttribute('class', style);
            rect.addEventListener('mousedown', (e) => handleNodeDragStart(e, node));
            g.appendChild(rect);

            
            let cellWidth = 40;
            node.cells.forEach((cell, idx) => {
                let cellX = idx * cellWidth;
                
                
                if (idx > 0) {
                    let line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
                    line.setAttribute('x1', cellX);
                    line.setAttribute('y1', '0');
                    line.setAttribute('x2', cellX);
                    line.setAttribute('y2', node.height);
                    line.setAttribute('stroke', 'rgba(255,255,255,0.2)');
                    g.appendChild(line);
                }

                if (cell.type === 'val') {
                    
                    let valText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
                    valText.setAttribute('class', 'node-text ziviani-val');
                    valText.setAttribute('x', cellX + cellWidth / 2);
                    valText.setAttribute('y', node.height / 2 + 5);
                    valText.textContent = cell.value;
                    g.appendChild(valText);
                    
                    
                    let nameText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
                    nameText.setAttribute('class', 'node-label-small');
                    nameText.setAttribute('x', cellX + cellWidth / 2);
                    nameText.setAttribute('y', -8);
                    nameText.textContent = cell.label;
                    g.appendChild(nameText);
                } else if (cell.type === 'ptr') {
                    
                    let portCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
                    portCircle.setAttribute('cx', cellX + cellWidth / 2);
                    portCircle.setAttribute('cy', node.height / 2);
                    portCircle.setAttribute('r', '4');
                    portCircle.setAttribute('class', 'port');
                    
                    
                    portCircle.addEventListener('mousedown', (e) => {
                        e.stopPropagation(); 
                        let portX = node.x + cellX + cellWidth / 2;
                        let portY = node.y + node.height / 2;
                        handlePortDragStart(e, node, { name: cell.name, x: portX, y: portY });
                    });
                    
                    g.appendChild(portCircle);
                    
                    
                    let portText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
                    portText.setAttribute('class', 'node-label-small');
                    portText.setAttribute('x', cellX + cellWidth / 2);
                    portText.setAttribute('y', node.height + 15);
                    portText.textContent = cell.name;
                    g.appendChild(portText);
                }
            });
        }
        
        else {
            let rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
            rect.setAttribute('x', '0');
            rect.setAttribute('y', '0');
            rect.setAttribute('width', node.width || 70);
            rect.setAttribute('height', node.height || 45);

            let style = 'node-rect';
            if (node.styleClass) style += ` ${node.styleClass}`;
            if (node.highlighted) style += ' highlighted';
            if (node.isActive) style += ' active';
            rect.setAttribute('class', style);

            g.appendChild(rect);

            let text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            text.setAttribute('class', 'node-text');
            text.setAttribute('x', (node.width || 70) / 2);
            text.setAttribute('y', (node.height || 45) / 2);
            text.textContent = node.label;
            g.appendChild(text);

            
            if (node.index !== undefined) {
                let idxText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
                idxText.setAttribute('class', 'array-index');
                idxText.setAttribute('x', (node.width || 70) / 2);
                idxText.setAttribute('y', -10);
                idxText.textContent = `[ ${node.index} ]`;
                g.appendChild(idxText);
            }
        }
    });

    
    Array.from(canvasContainer.children).forEach(child => {
        if (!renderedIds.has(child.id)) {
            child.remove();
        }
    });
}





function getBezierPath(x1, y1, x2, y2) {
    
    let dx = x2 - x1;
    let dy = y2 - y1;
    let dr = Math.sqrt(dx * dx + dy * dy);
    
    let cx = (x1 + x2) / 2;
    let cy = (y1 + y2) / 2;

    if (dr >= 80) {
        cx += (dy / dr) * 15;
        cy -= (dx / dr) * 15;
    }

    return `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`;
}

function getBezierMidpoint(p1, p2) {
    
    let dx = p2.x - p1.x;
    let dy = p2.y - p1.y;
    let dr = Math.sqrt(dx * dx + dy * dy);
    
    if (dr === 0) return { x: p1.x, y: p1.y };
    
    let cx = (p1.x + p2.x) / 2 + (dy / dr) * 15;
    let cy = (p1.y + p2.y) / 2 - (dx / dr) * 15;

    
    return {
        x: 0.25 * p1.x + 0.5 * cx + 0.25 * p2.x,
        y: 0.25 * p1.y + 0.5 * cy + 0.25 * p2.y
    };
}


function getSVGCoords(clientX, clientY) {
    let pt = svgCanvas.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    
    let svgGroup = document.getElementById('canvas-container');
    return pt.matrixTransform(svgGroup.getScreenCTM().inverse());
}






function zoom(amount) {
    zoomScale = Math.max(0.2, Math.min(4.0, zoomScale + amount));
    applyTransform();
}

function handleViewportWheel(e) {
    e.preventDefault();
    let zoomFactor = e.deltaY < 0 ? 0.08 : -0.08;
    zoom(zoomFactor);
}

function applyTransform() {
    canvasContainer.setAttribute('transform', `translate(${panX}, ${panY}) scale(${zoomScale})`);
}

function resetZoomAndPan() {
    zoomScale = 1.0;
    panX = 0;
    panY = 0;
    applyTransform();
}


function handleViewportMouseDown(e) {
    
    if (e.target.tagName === 'svg' || (e.target.tagName === 'rect' && e.target.getAttribute('fill') === 'url(#grid)')) {
        isPanning = true;
        panStartX = e.clientX - panX;
        panStartY = e.clientY - panY;
        viewport.style.cursor = 'grabbing';
    }
}

function handleViewportMouseMove(e) {
    
    if (isPanning) {
        panX = e.clientX - panStartX;
        panY = e.clientY - panStartY;
        applyTransform();
        return;
    }

    
    if (isDraggingNode) {
        let svgCoords = getSVGCoords(e.clientX, e.clientY);
        isDraggingNode.x = svgCoords.x - dragOffset.x;
        isDraggingNode.y = svgCoords.y - dragOffset.y;
        
        
        renderLayout(CustomDSManager.getVisualLayout());
        return;
    }

    
    if (isDraggingLink) {
        let currentSVGCoords = getSVGCoords(e.clientX, e.clientY);
        
        
        let indicator = document.getElementById('drag-line-indicator');
        indicator.classList.remove('hidden');

        
        let indicatorLine = document.getElementById('indicator-line');
        if (!indicatorLine) {
            indicatorLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            indicatorLine.setAttribute('id', 'indicator-line');
            indicatorLine.setAttribute('stroke', '#9d4edd');
            indicatorLine.setAttribute('stroke-width', '2.5');
            indicatorLine.setAttribute('stroke-dasharray', '4 4');
            canvasContainer.appendChild(indicatorLine);
        }

        
        indicatorLine.setAttribute('x1', isDraggingLink.fromX);
        indicatorLine.setAttribute('y1', isDraggingLink.fromY);
        indicatorLine.setAttribute('x2', currentSVGCoords.x);
        indicatorLine.setAttribute('y2', currentSVGCoords.y);
    }
}

function handleViewportMouseUp(e) {
    if (isPanning) {
        isPanning = false;
        viewport.style.cursor = 'grab';
    }

    if (isDraggingNode) {
        isDraggingNode = null;
    }

    if (isDraggingLink) {
        
        let indicatorLine = document.getElementById('indicator-line');
        if (indicatorLine) indicatorLine.remove();

        let svgCoords = getSVGCoords(e.clientX, e.clientY);
        
        
        let targetNode = null;
        CustomDSManager.nodes.forEach(node => {
            if (node.id !== isDraggingLink.fromNodeId) {
                
                if (svgCoords.x >= node.x && svgCoords.x <= node.x + 100 &&
                    svgCoords.y >= node.y && svgCoords.y <= node.y + 60) {
                    targetNode = node;
                }
            }
        });

        if (targetNode) {
            CustomDSManager.connectPort(isDraggingLink.fromNodeId, isDraggingLink.portName, targetNode.id);
            explanationText.textContent = `Ponteiro conectado: ${isDraggingLink.portName} -> ${targetNode.name}.`;
        } else {
            
            CustomDSManager.connectPort(isDraggingLink.fromNodeId, isDraggingLink.portName, null);
            explanationText.textContent = `Ponteiro desconectado.`;
        }

        
        renderLayout(CustomDSManager.getVisualLayout());
        isDraggingLink = null;
    }
}





function handleNodeDragStart(e, nodeRef) {
    if (activeDS !== 'custom') return; 
    e.stopPropagation();

    
    let nodeObj = CustomDSManager.nodes.find(n => n.id === nodeRef.id);
    if (nodeObj) {
        isDraggingNode = nodeObj;
        let svgCoords = getSVGCoords(e.clientX, e.clientY);
        
        dragOffset.x = svgCoords.x - nodeObj.x;
        dragOffset.y = svgCoords.y - nodeObj.y;
    }
}

function handlePortDragStart(e, nodeRef, portRef) {
    if (activeDS !== 'custom') return;
    e.stopPropagation();

    
    isDraggingLink = {
        fromNodeId: nodeRef.id,
        portName: portRef.name,
        fromX: portRef.x,
        fromY: portRef.y
    };
}
