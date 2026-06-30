


const CustomDSManager = {
    
    nodes: [],      
    variables: {},  
    
    
    svgCanvas: null,
    dragStartPort: null, 
    
    init: function() {
        this.nodes = [];
        this.variables = {};
        this.dragStartPort = null;
    },

    
    clear: function() {
        this.nodes = [];
        this.variables = {};
        this.dragStartPort = null;
    },

    
    addNode: function(name, val, pointerNames = ['next', 'prev', 'child'], x = 300, y = 200) {
        
        let nameClean = String(name).trim();
        if (this.nodes.find(n => n.name === nameClean)) {
            nameClean = nameClean + "_" + (this.nodes.length + 1);
        }

        let id = 'custom-' + nameClean + '-' + Date.now();
        let ptrs = {};
        pointerNames.forEach(p => {
            if (p.trim()) ptrs[p.trim()] = null;
        });

        let newNode = {
            id,
            name: nameClean,
            val: String(val),
            x,
            y,
            pointers: ptrs
        };

        this.nodes.push(newNode);
        return newNode;
    },

    
    connectPort: function(fromNodeId, portName, toNodeId) {
        let node = this.nodes.find(n => n.id === fromNodeId);
        if (node && node.pointers.hasOwnProperty(portName)) {
            node.pointers[portName] = toNodeId; 
        }
    },

    getNodeCells: function(node) {
        let leftPtrs = [];
        let rightPtrs = [];
        let portNames = Object.keys(node.pointers);
        portNames.forEach(p => {
            if (/left|esq|prev|^ant$/i.test(p)) leftPtrs.push(p);
            else rightPtrs.push(p);
        });
        let cells = [];
        leftPtrs.forEach(p => cells.push({ type: 'ptr', name: p }));
        cells.push({ type: 'val', name: 'data', value: node.val, label: node.name });
        rightPtrs.forEach(p => cells.push({ type: 'ptr', name: p }));
        return cells;
    },

    
    getPortCoordinates: function(node, portName) {
        let cells = this.getNodeCells(node);
        let cellIndex = cells.findIndex(c => c.type === 'ptr' && c.name === portName);
        if (cellIndex === -1) cellIndex = 0; 
        
        let cellWidth = 40;
        let cellHeight = 40;
        
        return {
            x: node.x + cellIndex * cellWidth + cellWidth / 2,
            y: node.y + cellHeight / 2
        };
    },

    
    getVisualLayout: function() {
        let layoutNodes = [];
        let layoutLinks = [];

        this.nodes.forEach(n => {
            let portNames = Object.keys(n.pointers);
            
            
            let cells = this.getNodeCells(n);
            let nodeWidth = cells.length * 40;
            let nodeHeight = 40;

            layoutNodes.push({
                id: n.id,
                label: n.name,
                x: n.x,
                y: n.y,
                type: 'ziviani-node',
                width: nodeWidth,
                height: nodeHeight,
                cells: cells,
                ports: portNames.map((p) => {
                    let coords = this.getPortCoordinates(n, p);
                    return { name: p, x: coords.x, y: coords.y };
                })
            });

            
            portNames.forEach((p) => {
                let targetId = n.pointers[p];
                let fromCoords = this.getPortCoordinates(n, p);

                if (targetId) {
                    let targetNode = this.nodes.find(x => x.id === targetId);
                    if (targetNode) {
                        let targetCells = this.getNodeCells(targetNode);
                        let toCoords = {
                            x: targetNode.x + (targetCells.length * 40) / 2,
                            y: targetNode.y
                        };

                        layoutLinks.push({
                            id: `link-${n.id}-${p}-${targetId}`,
                            from: n.id,
                            to: targetId,
                            fromCoords: fromCoords,
                            toCoords: toCoords,
                            label: p
                        });
                    }
                } else {
                    
                    let groundId = `ground-${n.id}-${p}`;
                    let toCoords = {
                        x: fromCoords.x,
                        y: fromCoords.y + 20
                    };
                    layoutNodes.push({
                        id: groundId,
                        x: toCoords.x,
                        y: toCoords.y,
                        type: 'ground'
                    });
                    layoutLinks.push({
                        id: `link-${n.id}-${p}-${groundId}`,
                        from: n.id,
                        to: groundId,
                        fromCoords: fromCoords,
                        toCoords: toCoords,
                        label: p
                    });
                }
            });
        });

        return { nodes: layoutNodes, links: layoutLinks };
    },

    
    
    
    compileScript: function(scriptText) {
        let lines = scriptText.split('\n');
        let steps = [];
        
        
        let virtualNodes = []; 
        let virtualVars = {};  

        
        let nodeSpacingX = 140;
        let nodeSpacingY = 120;
        let nodeCounter = 0;

        function allocateCoordinates() {
            let col = nodeCounter % 4;
            let row = Math.floor(nodeCounter / 4);
            nodeCounter++;
            return {
                x: 150 + col * nodeSpacingX,
                y: 100 + row * nodeSpacingY
            };
        }

        
        const captureVMSnapshot = (lineIndex, explanation, activeNodeId = null, highlightLink = null) => {
            let layoutNodes = [];
            let layoutLinks = [];

            virtualNodes.forEach(vn => {
                let portNames = Object.keys(vn.pointers);
                let cells = this.getNodeCells(vn);
                let nodeWidth = cells.length * 40;
                let nodeHeight = 40;
                
                layoutNodes.push({
                    id: vn.id,
                    label: vn.name,
                    x: vn.x,
                    y: vn.y,
                    type: 'ziviani-node',
                    width: nodeWidth,
                    height: nodeHeight,
                    isActive: vn.id === activeNodeId,
                    cells: cells,
                    ports: portNames.map((p) => {
                        let coords = this.getPortCoordinates(vn, p);
                        return { name: p, x: coords.x, y: coords.y };
                    })
                });

                portNames.forEach((p) => {
                    let targetId = vn.pointers[p];
                    let fromCoords = this.getPortCoordinates(vn, p);

                    if (targetId) {
                        let targetNode = virtualNodes.find(x => x.id === targetId);
                        if (targetNode) {
                            let targetCells = this.getNodeCells(targetNode);
                            let toCoords = { x: targetNode.x + (targetCells.length * 40) / 2, y: targetNode.y };
                            let isHighlighted = highlightLink === `link-${vn.id}-${p}`;

                            layoutLinks.push({
                                id: `link-${vn.id}-${p}-${targetId}`,
                                from: vn.id,
                                to: targetId,
                                fromCoords,
                                toCoords,
                                label: p,
                                highlighted: isHighlighted
                            });
                        }
                    } else {
                        
                        let groundId = `ground-${vn.id}-${p}`;
                        let toCoords = {
                            x: fromCoords.x,
                            y: fromCoords.y + 20
                        };
                        layoutNodes.push({
                            id: groundId,
                            x: toCoords.x,
                            y: toCoords.y,
                            type: 'ground'
                        });
                        layoutLinks.push({
                            id: `link-${vn.id}-${p}-${groundId}`,
                            from: vn.id,
                            to: groundId,
                            fromCoords,
                            toCoords,
                            label: p
                        });
                    }
                });
            });

            
            let variablesList = {};
            for (let vName in virtualVars) {
                let targetNodeId = virtualVars[vName];
                let targetNode = virtualNodes.find(x => x.id === targetNodeId);
                if (targetNode) {
                    variablesList[vName] = `Node ${targetNode.name} (${targetNode.val})`;
                    
                    let match = layoutNodes.find(x => x.id === targetNodeId);
                    if (match) match.highlighted = true;
                } else {
                    variablesList[vName] = 'None';
                }
            }

            steps.push({
                pseudocodeLine: lineIndex,
                explanation: explanation,
                variables: variablesList,
                callStack: ['custom_script_exec()'],
                layout: { nodes: layoutNodes, links: layoutLinks }
            });
        }

        
        for (let i = 0; i < lines.length; i++) {
            let line = lines[i].trim();
            if (line === '') continue;

            
            if (line.startsWith('#')) {
                let expl = line.substring(1).trim();
                captureVMSnapshot(i, expl);
                continue;
            }

            
            let nodeMatch = line.match(/^([a-zA-Z0-9_]+)\s*=\s*Node\(([^)]+)\)$/i);
            if (nodeMatch) {
                let name = nodeMatch[1].trim();
                let args = nodeMatch[2].split(',');
                let val = args[0].trim();
                let ptrs = args.slice(1).map(x => x.trim()).filter(x => x !== '');
                if (ptrs.length === 0) ptrs = ['next', 'prev', 'child']; 

                let coords = allocateCoordinates();
                let nodeId = 'vm-' + name + '-' + i;
                let pointersObj = {};
                ptrs.forEach(p => pointersObj[p] = null);

                let newNode = {
                    id: nodeId,
                    name: name,
                    val: val,
                    x: coords.x,
                    y: coords.y,
                    pointers: pointersObj
                };

                virtualNodes.push(newNode);
                virtualVars[name] = nodeId; 

                captureVMSnapshot(i, `Instancia node ${name} with valor ${val} e ponteiros [${ptrs.join(', ')}].`, nodeId);
                continue;
            }

            
            let linkMatch = line.match(/^([a-zA-Z0-9_]+)\.([a-zA-Z0-9_]+)\s*=\s*([a-zA-Z0-9_]+)$/i);
            if (linkMatch) {
                let nodeVar = linkMatch[1].trim();
                let ptrName = linkMatch[2].trim();
                let targetVar = linkMatch[3].trim();

                
                let sourceNodeId = virtualVars[nodeVar];
                let sourceNode = virtualNodes.find(x => x.id === sourceNodeId);

                let targetNodeId = targetVar.toLowerCase() === 'none' || targetVar.toLowerCase() === 'null' ? null : virtualVars[targetVar];

                if (sourceNode) {
                    sourceNode.pointers[ptrName] = targetNodeId;
                    let targetLabel = targetNodeId ? virtualNodes.find(x => x.id === targetNodeId).name : 'None';
                    captureVMSnapshot(i, `Atualiza ponteiro: ${nodeVar}.${ptrName} = ${targetLabel}.`, sourceNode.id, `link-${sourceNode.id}-${ptrName}`);
                } else {
                    captureVMSnapshot(i, `Erro: Node ou variável '${nodeVar}' not found.`, null);
                }
                continue;
            }

            
            let delMatch = line.match(/^del\s+([a-zA-Z0-9_]+)\.([a-zA-Z0-9_]+)$/i);
            if (delMatch) {
                let nodeVar = delMatch[1].trim();
                let ptrName = delMatch[2].trim();

                let sourceNodeId = virtualVars[nodeVar];
                let sourceNode = virtualNodes.find(x => x.id === sourceNodeId);

                if (sourceNode) {
                    sourceNode.pointers[ptrName] = null;
                    captureVMSnapshot(i, `Deleta ponteiro: ${nodeVar}.${ptrName} = None.`, sourceNode.id);
                }
                continue;
            }

            
            let varMatch = line.match(/^([a-zA-Z0-9_]+)\s*=\s*([a-zA-Z0-9_.]+)(?:\s|$)/i);
            if (varMatch) {
                let varName = varMatch[1].trim();
                let assignmentRight = varMatch[2].trim();

                if (assignmentRight.toLowerCase() === 'none' || assignmentRight.toLowerCase() === 'null') {
                    virtualVars[varName] = null;
                    captureVMSnapshot(i, `Define variável '${varName}' as vazia (None).`);
                } 
                
                else if (assignmentRight.includes('.')) {
                    let parts = assignmentRight.split('.');
                    let sourceVar = parts[0].trim();
                    let ptrName = parts[1].trim();

                    let activeId = virtualVars[sourceVar];
                    let activeNode = virtualNodes.find(x => x.id === activeId);

                    if (activeNode) {
                        let nextNodeId = activeNode.pointers[ptrName];
                        virtualVars[varName] = nextNodeId;
                        let targetName = nextNodeId ? virtualNodes.find(x => x.id === nextNodeId).name : 'None';
                        captureVMSnapshot(i, `Avança variável '${varName}' seguindo ponteiro: ${sourceVar}.${ptrName} (aponta to ${targetName}).`, nextNodeId);
                    } else {
                        captureVMSnapshot(i, `Erro: Variável '${sourceVar}' não aponta to nenhum node.`, null);
                    }
                } 
                
                else {
                    let targetNodeId = virtualVars[assignmentRight];
                    if (targetNodeId) {
                        virtualVars[varName] = targetNodeId;
                        let targetNode = virtualNodes.find(x => x.id === targetNodeId);
                        captureVMSnapshot(i, `Define variável '${varName}' apontando to o node ${targetNode.name}.`, targetNodeId);
                    } else {
                        captureVMSnapshot(i, `Erro: Alvo de atribuição '${assignmentRight}' not found.`);
                    }
                }
                continue;
            }

            
            captureVMSnapshot(i, `Executa instrução: "${line}"`);
        }

        
        if (steps.length > 0) {
            let lastStep = steps[steps.length - 1];
            steps.push({
                pseudocodeLine: lines.length,
                explanation: "Depuração do script concluída with success.",
                variables: lastStep.variables,
                callStack: lastStep.callStack,
                layout: lastStep.layout
            });
        }

        return { steps, lines };
    }
};

window.CustomDSManager = CustomDSManager;
