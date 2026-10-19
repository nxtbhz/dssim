


let nodeUniqueIdCounter = 0;
function generateNodeId() {
    return 'node-' + (++nodeUniqueIdCounter);
}





function deepCopyTree(node) {
    if (!node) return null;
    return {
        id: node.id,
        val: node.val,
        height: node.height,
        color: node.color, 
        left: deepCopyTree(node.left),
        right: deepCopyTree(node.right)
    };
}

function computeTreeHeights(node) {
    if (!node) return -1;
    node.height = 1 + Math.max(computeTreeHeights(node.left), computeTreeHeights(node.right));
    return node.height;
}

function getBalanceFactor(node) {
    if (!node || node.height === undefined) return undefined;
    const leftHeight = node.left && node.left.height !== undefined ? node.left.height : -1;
    const rightHeight = node.right && node.right.height !== undefined ? node.right.height : -1;
    return leftHeight - rightHeight;
}

function calculateStandardCoordinates(node, x = 400, y = 80, dx = 160, dy = 80) {
    if (!node) return {};
    let coords = {};
    coords[node.id] = { x, y, dx, dy };
    Object.assign(coords, calculateStandardCoordinates(node.left, x - dx, y + dy, dx * 0.5, dy));
    Object.assign(coords, calculateStandardCoordinates(node.right, x + dx, y + dy, dx * 0.5, dy));
    return coords;
}


function getTreeLayout(node, x = 400, y = 80, dx = 160, dy = 80) {
    if (!node) return { nodes: [], links: [] };

    let nodes = [];
    let links = [];

    
    let actualX = node.hasOwnProperty('overrideX') ? node.overrideX : x;
    let actualY = node.hasOwnProperty('overrideY') ? node.overrideY : y;

    
    nodes.push({
        id: node.id,
        label: String(node.val),
        x: actualX,
        y: actualY,
        type: 'circle',
        color: node.color,
        bf: getBalanceFactor(node),
        height: node.height
    });

    
    if (node.left) {
        let leftLayout = getTreeLayout(node.left, actualX - dx, actualY + dy, dx * 0.5, dy);
        nodes = nodes.concat(leftLayout.nodes);
        links = links.concat(leftLayout.links);
        links.push({
            id: `link-${node.id}-${node.left.id}`,
            from: node.id,
            to: node.left.id,
            label: 'L'
        });
    } else {
        
        const groundId = `ground-L-${node.id}`;
        nodes.push({
            id: groundId,
            x: actualX - dx * 0.45,
            y: actualY + dy * 0.7,
            type: 'ground'
        });
        links.push({
            id: `link-${node.id}-${groundId}`,
            from: node.id,
            to: groundId,
            label: 'L'
        });
    }

    
    if (node.right) {
        let rightLayout = getTreeLayout(node.right, actualX + dx, actualY + dy, dx * 0.5, dy);
        nodes = nodes.concat(rightLayout.nodes);
        links = links.concat(rightLayout.links);
        links.push({
            id: `link-${node.id}-${node.right.id}`,
            from: node.id,
            to: node.right.id,
            label: 'R'
        });
    } else {
        
        const groundId = `ground-R-${node.id}`;
        nodes.push({
            id: groundId,
            x: actualX + dx * 0.45,
            y: actualY + dy * 0.7,
            type: 'ground'
        });
        links.push({
            id: `link-${node.id}-${groundId}`,
            from: node.id,
            to: groundId,
            label: 'R'
        });
    }

    return { nodes, links };
}





const BSTSimulator = {
    pseudocode: [
        "def insert(root, val):",
        "    if root is None:",
        "        return Node(val)",
        "    curr = root",
        "    while curr:",
        "        parent = curr",
        "        if val < curr.val:",
        "            curr = curr.left",
        "            if curr is None:",
        "                parent.left = Node(val)",
        "                return root",
        "        else:",
        "            curr = curr.right",
        "            if curr is None:",
        "                parent.right = Node(val)",
        "                return root"
    ],
    getLayout: function(root) { return getTreeLayout(root); },
    getSearchSteps: function(root, val) {
        let steps = []; let curr = root;
        function recordStep(explanation, vars, highlights) {
            let layout = getTreeLayout(root);
            layout.nodes.forEach(n => { if (highlights.nodes && highlights.nodes.includes(n.id)) n.highlighted = true; if (vars.curr && vars.curr.id === n.id) n.isActive = true; });
            steps.push({ pseudocodeLine: 0, explanation, variables: vars, callStack: [`bst_search(root, ${val})`], layout });
        }
        recordStep(`Starting search for ${val}`, { curr: null }, {});
        while (curr) {
            recordStep(`Comparing ${val} with ${curr.val}`, { curr }, { nodes: [curr.id] });
            if (val === curr.val) { recordStep(`Found!`, { curr }, { nodes: [curr.id] }); return { steps }; }
            else if (val < curr.val) { recordStep(`${val} < ${curr.val}, left.`, { curr }, { nodes: [curr.id] }); curr = curr.left; }
            else { recordStep(`${val} > ${curr.val}, right.`, { curr }, { nodes: [curr.id] }); curr = curr.right; }
        }
        recordStep(`Not found.`, { curr: null }, {}); return { steps };
    },


    getInsertionSteps: function(root, val) {
        let steps = [];
        let tree = deepCopyTree(root);
        
        
        function recordStep(lineIndex, explanation, vars, highlights, deletedLinks = []) {
            let layout = getTreeLayout(tree, 400, 80, 160, 80);
            
            
            layout.nodes.forEach(n => {
                if (highlights.nodes && highlights.nodes.includes(n.id)) {
                    n.highlighted = true;
                }
                if (vars.curr && vars.curr.id === n.id) {
                    n.isActive = true;
                }
                if (vars.parent && vars.parent.id === n.id) {
                    n.isParent = true;
                }
            });

            layout.links.forEach(l => {
                if (highlights.links && highlights.links.includes(l.id)) {
                    l.highlighted = true;
                }
            });

            
            deletedLinks.forEach(dl => {
                layout.links.push({
                    id: dl.id || `deleted-${dl.from}-${dl.to}`,
                    from: dl.from,
                    to: dl.to,
                    label: dl.label,
                    styleClass: 'delete'
                });
            });

            
            let variablesList = {};
            if (vars.curr) variablesList['curr'] = `Node(${vars.curr.val})`;
            else if (vars.hasOwnProperty('curr')) variablesList['curr'] = 'None';
            
            if (vars.parent) variablesList['parent'] = `Node(${vars.parent.val})`;
            if (vars.val) variablesList['val'] = String(vars.val);
            if (vars.new_node) variablesList['new_node'] = `Node(${vars.new_node})`;

            steps.push({
                pseudocodeLine: lineIndex,
                explanation: explanation,
                variables: variablesList,
                callStack: ['insert(root, ' + val + ')'],
                layout: layout
            });
        }

        let nodeVal = parseInt(val);
        if (isNaN(nodeVal)) nodeVal = val; 

        
        recordStep(1, "Starting insertion of " + nodeVal + ".", { val: nodeVal }, {});

        if (!tree) {
            
            tree = { id: generateNodeId(), val: nodeVal, left: null, right: null, height: 0 };
            recordStep(2, "Empty tree. Returns a new node root with the value " + nodeVal + ".", { val: nodeVal, new_node: nodeVal }, { nodes: [tree.id] });
            return { steps, finalTree: tree };
        }

        let curr = tree;
        let parent = null;
        recordStep(3, "Set curr = root to start search.", { curr, val: nodeVal }, {});

        while (curr) {
            parent = curr;
            recordStep(5, "Set parent = curr (keep reference to current parent).", { curr, parent, val: nodeVal }, {});
            
            recordStep(6, `Compare inserted value (${nodeVal}) with current node (${curr.val}).`, { curr, parent, val: nodeVal }, {});

            if (nodeVal < curr.val) {
                let nextNode = curr.left;
                recordStep(7, `${nodeVal} < ${curr.val}. Avança curr to a left.`, { curr: nextNode, parent, val: nodeVal }, {});
                
                if (!nextNode) {
                    let newNode = { id: generateNodeId(), val: nodeVal, left: null, right: null, height: 0 };
                    curr.left = newNode;
                    computeTreeHeights(tree);
                    
                    recordStep(9, `curr is None. Create new node and set parent.left = Node(${nodeVal}).`, { curr: null, parent, val: nodeVal, new_node: nodeVal }, { nodes: [newNode.id] });
                    recordStep(10, `Insertion completed with success. Returns the root.`, { val: nodeVal }, {});
                    break;
                }
                curr = nextNode;
            } else {
                let nextNode = curr.right;
                recordStep(12, `${nodeVal} >= ${curr.val}. Avança curr to a right.`, { curr: nextNode, parent, val: nodeVal }, {});
                
                if (!nextNode) {
                    let newNode = { id: generateNodeId(), val: nodeVal, left: null, right: null, height: 0 };
                    curr.right = newNode;
                    computeTreeHeights(tree);
                    
                    recordStep(14, `curr is None. Create new node and set parent.right = Node(${nodeVal}).`, { curr: null, parent, val: nodeVal, new_node: nodeVal }, { nodes: [newNode.id] });
                    recordStep(15, `Insertion completed with success. Returns the root.`, { val: nodeVal }, {});
                    break;
                }
                curr = nextNode;
            }
        }

        return { steps, finalTree: tree };
    }
};





const AVLSimulator = {
    pseudocode: [
        "def insert_avl(node, val):",
        "    if node is None: return Node(val)",
        "    # 1. Inserção recursiva padrão",
        "    if val < node.val: node.left = insert_avl(node.left, val)",
        "    else: node.right = insert_avl(node.right, val)",
        "    # 2. Atualiza altura e calcula Balance Factor",
        "    node.height = 1 + max(height(node.left), height(node.right))",
        "    balance = height(node.left) - height(node.right)",
        "    # 3. Trata os 4 casos de desbalanceamento",
        "    if balance > 1 and val < node.left.val: return right_rotate(node)",
        "    if balance < -1 and val > node.right.val: return left_rotate(node)",
        "    if balance > 1 and val > node.left.val:",
        "        node.left = left_rotate(node.left)",
        "        return right_rotate(node)",
        "    if balance < -1 and val < node.right.val:",
        "        node.right = right_rotate(node.right)",
        "        return left_rotate(node)",
        "    return node"
    ],
    getLayout: function(root) { return getTreeLayout(root); },
    getSearchSteps: function(root, val) {
        let steps = []; let curr = root;
        function recordStep(explanation, vars, highlights) {
            let layout = getTreeLayout(root);
            layout.nodes.forEach(n => { if (highlights.nodes && highlights.nodes.includes(n.id)) n.highlighted = true; if (vars.curr && vars.curr.id === n.id) n.isActive = true; });
            steps.push({ pseudocodeLine: 0, explanation, variables: vars, callStack: [`avl_search(root, ${val})`], layout });
        }
        recordStep(`Starting search for ${val}`, { curr: null }, {});
        while (curr) {
            recordStep(`Comparing ${val} with ${curr.val}`, { curr }, { nodes: [curr.id] });
            if (val === curr.val) { recordStep(`Found!`, { curr }, { nodes: [curr.id] }); return { steps }; }
            else if (val < curr.val) { recordStep(`${val} < ${curr.val}, left.`, { curr }, { nodes: [curr.id] }); curr = curr.left; }
            else { recordStep(`${val} > ${curr.val}, right.`, { curr }, { nodes: [curr.id] }); curr = curr.right; }
        }
        recordStep(`Not found.`, { curr: null }, {}); return { steps };
    },


    getInsertionSteps: function(root, val) {
        let steps = [];
        let tree = deepCopyTree(root);
        let nodeVal = parseInt(val);
        if (isNaN(nodeVal)) nodeVal = val;

        
        let path = [];
        let deletedLinks = [];

        function recordStep(lineIndex, explanation, vars, highlights) {
            let layout = getTreeLayout(tree, 400, 80, 160, 80);
            
            layout.nodes.forEach(n => {
                if (highlights.nodes && highlights.nodes.includes(n.id)) n.highlighted = true;
                if (vars.curr && vars.curr.id === n.id) n.isActive = true;
                if (vars.unbalanced && vars.unbalanced.id === n.id) n.isParent = true; 
            });

            layout.links.forEach(l => {
                if (highlights.links && highlights.links.includes(l.id)) l.highlighted = true;
            });

            
            deletedLinks.forEach(dl => {
                layout.links.push({
                    id: dl.id || `deleted-${dl.from}-${dl.to}`,
                    from: dl.from,
                    to: dl.to,
                    label: dl.label,
                    styleClass: 'delete'
                });
            });

            let variablesList = {};
            if (vars.curr) variablesList['curr'] = `Node(${vars.curr.val})`;
            if (vars.val) variablesList['val'] = String(vars.val);
            if (vars.balance !== undefined) variablesList['balance'] = String(vars.balance);
            if (vars.new_node) variablesList['new_node'] = `Node(${vars.new_node})`;

            steps.push({
                pseudocodeLine: lineIndex,
                explanation: explanation,
                variables: variablesList,
                callStack: vars.stack || ['insert_avl(root, ' + val + ')'],
                layout: layout
            });
        }

        
        function recursiveInsert(node, value, stack) {
            let currentStack = [...stack, `insert_avl(${node ? node.val : 'None'}, ${value})`];
            
            if (!node) {
                let newNode = { id: generateNodeId(), val: value, left: null, right: null, height: 0 };
                recordStep(1, `Recursion base reached. Return new node (${value}).`, { curr: newNode, val: value, stack: currentStack }, {});
                return { node: newNode, insertedId: newNode.id };
            }

            path.push(node.id);
            recordStep(0, `Visit node ${node.val} to insert ${value}.`, { curr: node, val: value, stack: currentStack }, { nodes: [node.id] });

            let insertedId = null;
            if (value < node.val) {
                recordStep(3, `${value} < ${node.val}. Entrando na subárvore left.`, { curr: node, val: value, stack: currentStack }, {});
                let res = recursiveInsert(node.left, value, currentStack);
                node.left = res.node;
                insertedId = res.insertedId;
            } else {
                recordStep(4, `${value} >= ${node.val}. Entrando na subárvore right.`, { curr: node, val: value, stack: currentStack }, {});
                let res = recursiveInsert(node.right, value, currentStack);
                node.right = res.node;
                insertedId = res.insertedId;
            }

            
            computeTreeHeights(tree);
            let balance = getBalanceFactor(node);
            
            recordStep(6, `Rewinding recursion on node ${node.val}. Updated height: ${node.height}.`, { curr: node, val: value, balance, stack: currentStack }, { nodes: [insertedId] });
            recordStep(7, `Calculate Balance Factor of ${node.val}: ${balance} (left height - right height).`, { curr: node, val: value, balance, stack: currentStack }, {});

            
            
            if (balance > 1 && value < node.left.val) {
                recordStep(9, `Balance Factor (${balance}) > 1 e ${value} < ${node.left.val}. Caso Esquerda-Esquerda. Executa rotação à right no node ${node.val}.`, { unbalanced: node, val: value, balance, stack: currentStack }, {});
                node = rightRotate(node, currentStack);
            }
            
            else if (balance < -1 && value > node.right.val) {
                recordStep(10, `Balance Factor (${balance}) < -1 e ${value} > ${node.right.val}. Caso Direita-Direita. Executa rotação à left no node ${node.val}.`, { unbalanced: node, val: value, balance, stack: currentStack }, {});
                node = leftRotate(node, currentStack);
            }
            
            else if (balance > 1 && value > node.left.val) {
                recordStep(11, `Balance Factor (${balance}) > 1 e ${value} > ${node.left.val}. Left-Right Case.`, { unbalanced: node, val: value, balance, stack: currentStack }, {});
                recordStep(12, `Passo 1: Executa rotação à left no filho esquerdo (${node.left.val}).`, { curr: node.left, val: value, balance, stack: currentStack }, {});
                node.left = leftRotate(node.left, currentStack);
                
                recordStep(13, `Passo 2: Executa rotação à right no node desbalanceado (${node.val}).`, { unbalanced: node, val: value, balance, stack: currentStack }, {});
                node = rightRotate(node, currentStack);
            }
            
            else if (balance < -1 && value < node.right.val) {
                recordStep(14, `Balance Factor (${balance}) < -1 e ${value} < ${node.right.val}. Right-Left Case.`, { unbalanced: node, val: value, balance, stack: currentStack }, {});
                recordStep(15, `Passo 1: Executa rotação à right no filho direito (${node.right.val}).`, { curr: node.right, val: value, balance, stack: currentStack }, {});
                node.right = rightRotate(node.right, currentStack);
                
                recordStep(16, `Passo 2: Executa rotação à left no node desbalanceado (${node.val}).`, { unbalanced: node, val: value, balance, stack: currentStack }, {});
                node = leftRotate(node, currentStack);
            }

            return { node, insertedId };
        }

        
        function findParent(root, targetId) {
            if (!root) return null;
            if ((root.left && root.left.id === targetId) || (root.right && root.right.id === targetId)) return root;
            let leftSearch = findParent(root.left, targetId);
            if (leftSearch) return leftSearch;
            return findParent(root.right, targetId);
        }

        
        function leftRotate(z, stack) {
            let y = z.right;
            let T2 = y.left;

            
            recordStep(10, `Left Rotation on ${z.val}: Identifies Z = ${z.val}, its right child Y = ${y.val}, e a subárvore left de Y (T2) = ${T2 ? T2.val : 'NIL'}.`, { curr: z, stack }, { nodes: [z.id, y.id, T2 ? T2.id : null].filter(Boolean) });

            
            deletedLinks.push({ from: z.id, to: y.id, label: 'R' });
            if (T2) deletedLinks.push({ from: y.id, to: T2.id, label: 'L' });
            
            recordStep(10, `Left Rotation on ${z.val}: Disconnect pointers Z.right and Y.left.`, { curr: z, stack }, {});
            deletedLinks = []; 

            
            let coords = calculateStandardCoordinates(tree);
            let zCoord = coords[z.id];
            let yCoord = coords[y.id];
            let t2Coord = T2 ? coords[T2.id] : null;

            if (zCoord && yCoord) {
                
                y.overrideX = (yCoord.x + zCoord.x) / 2;
                y.overrideY = (yCoord.y + zCoord.y) / 2 - 15;

                z.overrideX = (zCoord.x + (zCoord.x - yCoord.dx)) / 2;
                z.overrideY = (zCoord.y + (zCoord.y + yCoord.dy)) / 2;

                if (T2 && t2Coord) {
                    T2.overrideX = (t2Coord.x + (z.overrideX + yCoord.dx * 0.5)) / 2;
                    T2.overrideY = (t2Coord.y + (z.overrideY + yCoord.dy)) / 2;
                }
            }

            
            let parent = findParent(tree, z.id);
            let isLeftChild = parent && parent.left === z;
            
            y.left = z;
            z.right = T2;
            
            if (parent) {
                if (isLeftChild) parent.left = y;
                else parent.right = y;
            } else {
                tree = y;
            }

            recordStep(10, `Left Rotation on ${z.val}: Point Y.left = Z and Z.right = T2. Nodes move.`, { curr: y, stack }, { nodes: [y.id, z.id] });

            
            delete y.overrideX;
            delete y.overrideY;
            delete z.overrideX;
            delete z.overrideY;
            if (T2) {
                delete T2.overrideX;
                delete T2.overrideY;
            }

            computeTreeHeights(tree);
            recordStep(10, `Left Rotation completed: ${y.val} repositioned as new parent of ${z.val}.`, { curr: y, stack }, { nodes: [y.id, z.id] });
            return y;
        }

        
        function rightRotate(z, stack) {
            let y = z.left;
            let T2 = y.right;

            
            recordStep(9, `Right Rotation on ${z.val}: Identifies Z = ${z.val}, its left child Y = ${y.val}, e a subárvore right de Y (T2) = ${T2 ? T2.val : 'NIL'}.`, { curr: z, stack }, { nodes: [z.id, y.id, T2 ? T2.id : null].filter(Boolean) });

            
            deletedLinks.push({ from: z.id, to: y.id, label: 'L' });
            if (T2) deletedLinks.push({ from: y.id, to: T2.id, label: 'R' });
            
            recordStep(9, `Right Rotation on ${z.val}: Disconnect pointers Z.left and Y.right.`, { curr: z, stack }, {});
            deletedLinks = [];

            
            let coords = calculateStandardCoordinates(tree);
            let zCoord = coords[z.id];
            let yCoord = coords[y.id];
            let t2Coord = T2 ? coords[T2.id] : null;

            if (zCoord && yCoord) {
                y.overrideX = (yCoord.x + zCoord.x) / 2;
                y.overrideY = (yCoord.y + zCoord.y) / 2 - 15;

                z.overrideX = (zCoord.x + (zCoord.x + yCoord.dx)) / 2;
                z.overrideY = (zCoord.y + (zCoord.y + yCoord.dy)) / 2;

                if (T2 && t2Coord) {
                    T2.overrideX = (t2Coord.x + (z.overrideX - yCoord.dx * 0.5)) / 2;
                    T2.overrideY = (t2Coord.y + (z.overrideY + yCoord.dy)) / 2;
                }
            }

            
            let parent = findParent(tree, z.id);
            let isLeftChild = parent && parent.left === z;
            
            y.right = z;
            z.left = T2;
            
            if (parent) {
                if (isLeftChild) parent.left = y;
                else parent.right = y;
            } else {
                tree = y;
            }

            recordStep(9, `Right Rotation on ${z.val}: Point Y.right = Z and Z.left = T2. Nodes move.`, { curr: y, stack }, { nodes: [y.id, z.id] });

            
            delete y.overrideX;
            delete y.overrideY;
            delete z.overrideX;
            delete z.overrideY;
            if (T2) {
                delete T2.overrideX;
                delete T2.overrideY;
            }

            computeTreeHeights(tree);
            recordStep(9, `Right Rotation completed: ${y.val} repositioned as new parent of ${z.val}.`, { curr: y, stack }, { nodes: [y.id, z.id] });
            return y;
        }

        let res = recursiveInsert(tree, nodeVal, []);
        tree = res.node;
        computeTreeHeights(tree);

        
        recordStep(17, `Retorna o node root. Data Structure AVL balanced with success!`, { curr: tree, val: nodeVal }, {});

        return { steps, finalTree: tree };
    }
};





const RBSimulator = {
    pseudocode: [
        "def rb_insert(tree, val):",
        "    # 1. Inserção BST padrão, node inserido as RED",
        "    z = bst_insert(tree, val); z.color = RED",
        "    # 2. Corrigir violações das propriedades RB",
        "    while z != root and z.parent.color == RED:",
        "        if z.parent == z.parent.parent.left:",
        "            uncle = z.parent.parent.right",
        "            if uncle.color == RED:  # Caso 1: Recolore",
        "                z.parent.color = BLACK; uncle.color = BLACK",
        "                z.parent.parent.color = RED; z = z.parent.parent",
        "            else:",
        "                if z == z.parent.right: # Caso 2: Rotação Esq",
        "                    z = z.parent; left_rotate(tree, z)",
        "                # Caso 3: Rotação Dir no avô",
        "                z.parent.color = BLACK; z.parent.parent.color = RED",
        "                right_rotate(tree, z.parent.parent)",
        "        else: # Simétrico to subárvore right",
        "            ...",
        "    root.color = BLACK"
    ],
    getLayout: function(root) { return getTreeLayout(root); },
    getSearchSteps: function(root, val) {
        let steps = []; let curr = root;
        function recordStep(explanation, vars, highlights) {
            let layout = getTreeLayout(root);
            layout.nodes.forEach(n => { if (highlights.nodes && highlights.nodes.includes(n.id)) n.highlighted = true; if (vars.curr && vars.curr.id === n.id) n.isActive = true; });
            steps.push({ pseudocodeLine: 0, explanation, variables: vars, callStack: [`rb_search(root, ${val})`], layout });
        }
        recordStep(`Starting search for ${val}`, { curr: null }, {});
        while (curr) {
            recordStep(`Comparing ${val} with ${curr.val}`, { curr }, { nodes: [curr.id] });
            if (val === curr.val) { recordStep(`Found!`, { curr }, { nodes: [curr.id] }); return { steps }; }
            else if (val < curr.val) { recordStep(`${val} < ${curr.val}, left.`, { curr }, { nodes: [curr.id] }); curr = curr.left; }
            else { recordStep(`${val} > ${curr.val}, right.`, { curr }, { nodes: [curr.id] }); curr = curr.right; }
        }
        recordStep(`Not found.`, { curr: null }, {}); return { steps };
    },


    getInsertionSteps: function(root, val) {
        
        
        
        let steps = [];
        
        
        function buildWithParents(node, parent = null) {
            if (!node) return null;
            let n = {
                id: node.id,
                val: node.val,
                color: node.color || 'black-node',
                parent: parent,
                left: null,
                right: null
            };
            n.left = buildWithParents(node.left, n);
            n.right = buildWithParents(node.right, n);
            return n;
        }

        let tree = buildWithParents(root);
        let nodeVal = parseInt(val);
        if (isNaN(nodeVal)) nodeVal = val;
        let deletedLinks = [];

        function recordStep(lineIndex, explanation, vars, highlights) {
            let layout = getTreeLayout(tree, 400, 80, 160, 80);
            
            
            layout.nodes.forEach(n => {
                if (highlights.nodes && highlights.nodes.includes(n.id)) n.highlighted = true;
                if (vars.z && vars.z.id === n.id) n.isActive = true;
                if (vars.uncle && vars.uncle.id === n.id) n.isParent = true; 
            });

            layout.links.forEach(l => {
                if (highlights.links && highlights.links.includes(l.id)) l.highlighted = true;
            });

            deletedLinks.forEach(dl => {
                layout.links.push({
                    id: dl.id || `deleted-${dl.from}-${dl.to}`,
                    from: dl.from,
                    to: dl.to,
                    label: dl.label,
                    styleClass: 'delete'
                });
            });

            let variablesList = {};
            if (vars.z) variablesList['z'] = `Node(${vars.z.val}, ${vars.z.color === 'red-node' ? 'RED' : 'BLACK'})`;
            if (vars.uncle) variablesList['tio'] = `Node(${vars.uncle.val}, ${vars.uncle.color === 'red-node' ? 'RED' : 'BLACK'})`;
            if (vars.val) variablesList['val'] = String(vars.val);

            steps.push({
                pseudocodeLine: lineIndex,
                explanation: explanation,
                variables: variablesList,
                callStack: ['rb_insert(tree, ' + val + ')'],
                layout: layout
            });
        }

        
        function getRoot(node) {
            if (!node) return null;
            let temp = node;
            while (temp.parent) temp = temp.parent;
            return temp;
        }

        
        function rbLeftRotate(x, lineNum) {
            let y = x.right;
            if (!y) return;
            let T2 = y.left;

            
            recordStep(lineNum, `Left Rotation on ${x.val}: Identifies pivot Y = ${y.val} e subárvore left T2 = ${T2 ? T2.val : 'NIL'}.`, { z, uncle: y }, { nodes: [x.id, y.id, T2 ? T2.id : null].filter(Boolean) });

            
            deletedLinks.push({ from: x.id, to: y.id, label: 'R' });
            if (T2) deletedLinks.push({ from: y.id, to: T2.id, label: 'L' });
            recordStep(lineNum, `Left Rotation on ${x.val}: Disconnect pointers X.right and Y.left.`, { z }, {});
            deletedLinks = [];

            
            let coords = calculateStandardCoordinates(tree);
            let xCoord = coords[x.id];
            let yCoord = coords[y.id];
            let t2Coord = T2 ? coords[T2.id] : null;

            if (xCoord && yCoord) {
                y.overrideX = (yCoord.x + xCoord.x) / 2;
                y.overrideY = (yCoord.y + xCoord.y) / 2 - 15;

                x.overrideX = (xCoord.x + (xCoord.x - yCoord.dx)) / 2;
                x.overrideY = (xCoord.y + (xCoord.y + yCoord.dy)) / 2;

                if (T2 && t2Coord) {
                    T2.overrideX = (t2Coord.x + (x.overrideX + yCoord.dx * 0.5)) / 2;
                    T2.overrideY = (t2Coord.y + (x.overrideY + yCoord.dy)) / 2;
                }
            }

            
            x.right = T2;
            if (T2) T2.parent = x;
            y.parent = x.parent;
            if (!x.parent) {
                tree = y;
            } else if (x === x.parent.left) {
                x.parent.left = y;
            } else {
                x.parent.right = y;
            }
            y.left = x;
            x.parent = y;

            recordStep(lineNum, `Left Rotation on ${x.val}: Points Y.left = X e X.right = T2. The nodes start to shift.`, { z, uncle: y }, { nodes: [y.id, x.id] });

            
            delete y.overrideX;
            delete y.overrideY;
            delete x.overrideX;
            delete x.overrideY;
            if (T2) {
                delete T2.overrideX;
                delete T2.overrideY;
            }

            recordStep(lineNum, `Left Rotation completed: ${y.val} repositioned as new parent of ${x.val}.`, { z }, { nodes: [y.id, x.id] });
        }

        
        function rbRightRotate(x, lineNum) {
            let y = x.left;
            if (!y) return;
            let T2 = y.right;

            
            recordStep(lineNum, `Right Rotation on ${x.val}: Identifies pivot Y = ${y.val} e subárvore right T2 = ${T2 ? T2.val : 'NIL'}.`, { z, uncle: y }, { nodes: [x.id, y.id, T2 ? T2.id : null].filter(Boolean) });

            
            deletedLinks.push({ from: x.id, to: y.id, label: 'L' });
            if (T2) deletedLinks.push({ from: y.id, to: T2.id, label: 'R' });
            recordStep(lineNum, `Right Rotation on ${x.val}: Disconnect pointers X.left and Y.right.`, { z }, {});
            deletedLinks = [];

            
            let coords = calculateStandardCoordinates(tree);
            let xCoord = coords[x.id];
            let yCoord = coords[y.id];
            let t2Coord = T2 ? coords[T2.id] : null;

            if (xCoord && yCoord) {
                y.overrideX = (yCoord.x + xCoord.x) / 2;
                y.overrideY = (yCoord.y + xCoord.y) / 2 - 15;

                x.overrideX = (xCoord.x + (xCoord.x + yCoord.dx)) / 2;
                x.overrideY = (xCoord.y + (xCoord.y + yCoord.dy)) / 2;

                if (T2 && t2Coord) {
                    T2.overrideX = (t2Coord.x + (x.overrideX - yCoord.dx * 0.5)) / 2;
                    T2.overrideY = (t2Coord.y + (x.overrideY + yCoord.dy)) / 2;
                }
            }

            
            x.left = T2;
            if (T2) T2.parent = x;
            y.parent = x.parent;
            if (!x.parent) {
                tree = y;
            } else if (x === x.parent.right) {
                x.parent.right = y;
            } else {
                x.parent.left = y;
            }
            y.right = x;
            x.parent = y;

            recordStep(lineNum, `Right Rotation on ${x.val}: Points Y.right = X e X.left = T2. The nodes start to shift.`, { z, uncle: y }, { nodes: [y.id, x.id] });

            
            delete y.overrideX;
            delete y.overrideY;
            delete x.overrideX;
            delete x.overrideY;
            if (T2) {
                delete T2.overrideX;
                delete T2.overrideY;
            }

            recordStep(lineNum, `Right Rotation completed: ${y.val} repositioned as new parent of ${x.val}.`, { z }, { nodes: [y.id, x.id] });
        }

        
        let z = { id: generateNodeId(), val: nodeVal, color: 'red-node', left: null, right: null, parent: null };
        recordStep(1, `Starting insertion. Inserting ${nodeVal} as node red (RED).`, { val: nodeVal }, {});

        if (!tree) {
            z.color = 'black-node';
            tree = z;
            recordStep(18, `Tree was empty. Root node must always be BLACK.`, { z }, { nodes: [z.id] });
            return { steps, finalTree: tree };
        }

        let curr = tree;
        let p = null;
        while (curr) {
            p = curr;
            if (nodeVal < curr.val) {
                if (!curr.left) {
                    curr.left = z;
                    z.parent = curr;
                    break;
                }
                curr = curr.left;
            } else {
                if (!curr.right) {
                    curr.right = z;
                    z.parent = curr;
                    break;
                }
                curr = curr.right;
            }
        }

        recordStep(2, `Node ${nodeVal} inserted in tree in the correct place. Initial color: RED.`, { z }, { nodes: [z.id] });

        
        while (z && z.parent && z.parent.parent && z.parent.color === 'red-node') {
            recordStep(4, `Check balance loop: z.parent is RED. Red-red conflict detected!`, { z }, {});

            if (z.parent === z.parent.parent.left) {
                let uncle = z.parent.parent.right; 
                let uncleColor = uncle ? uncle.color : 'black-node';

                recordStep(6, `Parent of z (${z.parent.val}) is on the left. Identifies uncle (uncle): ${uncle ? uncle.val : 'NIL'}.`, { z, uncle }, {});

                if (uncleColor === 'red-node') {
                    
                    recordStep(7, `Case 1: Uncle (${uncle.val}) is RED. Recolor parent, uncle and grandparent.`, { z, uncle }, {});
                    
                    z.parent.color = 'black-node';
                    uncle.color = 'black-node';
                    z.parent.parent.color = 'red-node';
                    
                    z = z.parent.parent;
                    recordStep(9, `Parent and uncle painted BLACK. Grandparent painted RED. z advances to grandparent (${z.val}).`, { z }, { nodes: [z.id] });
                } else {
                    
                    if (z === z.parent.right) {
                        z = z.parent;
                        rbLeftRotate(z, 11);
                    }
                    
                    
                    recordStep(14, `Case 3: Uncle is BLACK and z is left child (Line). Recolor parent BLACK and grandparent RED.`, { z }, {});
                    z.parent.color = 'black-node';
                    z.parent.parent.color = 'red-node';
                    
                    let grandparent = z.parent.parent;
                    rbRightRotate(grandparent, 15);
                }
            } else {
                
                let uncle = z.parent.parent.left;
                let uncleColor = uncle ? uncle.color : 'black-node';

                recordStep(16, `Parent of z (${z.parent.val}) is on the right. Identifies uncle (uncle): ${uncle ? uncle.val : 'NIL'}.`, { z, uncle }, {});

                if (uncleColor === 'red-node') {
                    recordStep(7, `Case 1 (Symmetric): Uncle (${uncle.val}) is RED. Recolor parent, uncle and grandparent.`, { z, uncle }, {});
                    
                    z.parent.color = 'black-node';
                    uncle.color = 'black-node';
                    z.parent.parent.color = 'red-node';
                    
                    z = z.parent.parent;
                    recordStep(9, `Parent and uncle painted BLACK. Grandparent painted RED. z advances to grandparent (${z.val}).`, { z }, {});
                } else {
                    if (z === z.parent.left) {
                        z = z.parent;
                        rbRightRotate(z, 11);
                    }
                    
                    recordStep(14, `Case 3 (Symmetric): Uncle is BLACK and z is right child. Recolor parent BLACK and grandparent RED.`, { z }, {});
                    z.parent.color = 'black-node';
                    z.parent.parent.color = 'red-node';
                    
                    let grandparent = z.parent.parent;
                    rbLeftRotate(grandparent, 15);
                }
            }
        }

        
        let currentRoot = getRoot(z || tree);
        if (currentRoot.color !== 'black-node') {
            currentRoot.color = 'black-node';
            recordStep(18, `Ensure root node (${currentRoot.val}) is painted BLACK.`, { z }, { nodes: [currentRoot.id] });
        }

        
        function cleanParents(node) {
            if (!node) return null;
            return {
                id: node.id,
                val: node.val,
                color: node.color,
                left: cleanParents(node.left),
                right: cleanParents(node.right)
            };
        }

        return { steps, finalTree: cleanParents(currentRoot) };
    }
};





const HashTableSimulator = {
    pseudocode: [
        "def hash_insert(table, key, size):",
        "    index = hash_function(key) % size",
        "    new_node = Node(key)",
        "    if table[index] is None:",
        "        table[index] = new_node",
        "    else:",
        "        curr = table[index]",
        "        while curr.next:",
        "            if curr.key == key: # Evita duplicados",
        "                return",
        "            curr = curr.next",
        "        curr.next = new_node"
    ],

    
    getSearchSteps: function(table, val, size) {
        let steps = [];
        let numericKey = parseInt(val);
        let asciiSum = isNaN(numericKey) ? [...String(val)].reduce((sum, char) => sum + char.charCodeAt(0), 0) : numericKey;
        let index = asciiSum % size;
        function recordStep(explanation, vars, highlights) {
            let layout = HashTableSimulator.getLayout(table, size);
            layout.nodes.forEach(n => {
                if (highlights.nodes && highlights.nodes.includes(n.id)) n.highlighted = true;
                if (vars.curr && vars.curr.id === n.id) n.isActive = true;
            });
            steps.push({ pseudocodeLine: 0, explanation, variables: vars, callStack: [`hash_search(table, "${val}", ${size})`], layout });
        }
        recordStep(`Calculating hash for "${val}": sum(ASCII) = ${asciiSum}, slot = ${index}.`, { key: val, index }, {});
        let curr = table[index];
        while (curr) {
            recordStep(`Comparing "${curr.val}" with "${val}" in slot ${index}.`, { key: val, index, curr: curr }, { nodes: [curr.id] });
            if (curr.val === val) {
                recordStep(`Key "${val}" found!`, { key: val, index, curr: curr }, { nodes: [curr.id] });
                return { steps };
            }
            curr = curr.next;
        }
        recordStep(`Key "${val}" não encontrada in slot ${index}.`, { key: val, index }, {});
        return { steps };
    },
    getLayout: function(table, size) {
        let nodes = [];
        let links = [];

        
        for (let i = 0; i < size; i++) {
            let bucketId = `bucket-${i}`;
            nodes.push({
                id: bucketId,
                label: `Slot [ ${i} ]`,
                x: 100,
                y: 80 + i * 70,
                type: 'rect',
                width: 80,
                height: 40,
                styleClass: 'array-cell'
            });

            
            let curr = table[i];
            let prevId = bucketId;
            let colIndex = 0;

            if (!curr) {
                
                let groundId = `ground-bucket-${i}`;
                nodes.push({
                    id: groundId,
                    x: 200,
                    y: 80 + i * 70 + 20,
                    type: 'ground'
                });
                links.push({
                    id: `link-${bucketId}-${groundId}`,
                    from: bucketId,
                    to: groundId,
                    label: 'null'
                });
            } else {
                while (curr) {
                    let nodeId = curr.id;
                    nodes.push({
                        id: nodeId,
                        label: String(curr.val),
                        x: 230 + colIndex * 110,
                        y: 80 + i * 70,
                        type: 'rect',
                        width: 70,
                        height: 40
                    });

                    links.push({
                        id: `link-${prevId}-${nodeId}`,
                        from: prevId,
                        to: nodeId,
                        label: colIndex === 0 ? 'head' : 'next'
                    });

                    prevId = nodeId;
                    if (!curr.next) {
                        
                        let groundId = `ground-node-${nodeId}`;
                        nodes.push({
                            id: groundId,
                            x: 230 + (colIndex + 1) * 110 - 30,
                            y: 80 + i * 70 + 20,
                            type: 'ground'
                        });
                        links.push({
                            id: `link-${nodeId}-${groundId}`,
                            from: nodeId,
                            to: groundId,
                            label: 'next'
                        });
                    }
                    curr = curr.next;
                    colIndex++;
                }
            }
        }

        return { nodes, links };
    },

    getInsertionSteps: function(table, val, size = 6) {
        let steps = [];
        
        
        let tableCopy = [];
        for (let i = 0; i < size; i++) {
            let curr = table[i];
            let head = null;
            let prev = null;
            while (curr) {
                let n = { id: curr.id, val: curr.val, next: null };
                if (!head) head = n;
                if (prev) prev.next = n;
                prev = n;
                curr = curr.next;
            }
            tableCopy.push(head);
        }

        function recordStep(lineIndex, explanation, vars, highlights, deletedLinks = []) {
            let layout = HashTableSimulator.getLayout(tableCopy, size);
            
            
            layout.nodes.forEach(n => {
                if (highlights.nodes && highlights.nodes.includes(n.id)) n.highlighted = true;
                if (vars.curr && vars.curr.id === n.id) n.isActive = true;
                if (vars.index !== undefined && `bucket-${vars.index}` === n.id) n.isActive = true;
            });

            layout.links.forEach(l => {
                if (highlights.links && highlights.links.includes(l.id)) l.highlighted = true;
            });

            deletedLinks.forEach(dl => {
                layout.links.push({
                    id: dl.id || `deleted-${dl.from}-${dl.to}`,
                    from: dl.from,
                    to: dl.to,
                    label: dl.label,
                    styleClass: 'delete'
                });
            });

            let variablesList = {};
            if (vars.index !== undefined) variablesList['index'] = String(vars.index);
            if (vars.key !== undefined) variablesList['key'] = String(vars.key);
            if (vars.curr) variablesList['curr'] = `Node(${vars.curr.val})`;
            if (vars.new_node) variablesList['new_node'] = `Node(${vars.new_node})`;

            steps.push({
                pseudocodeLine: lineIndex,
                explanation: explanation,
                variables: variablesList,
                callStack: [`hash_insert(table, "${val}", ${size})`],
                layout: layout
            });
        }

        
        let numericKey = parseInt(val);
        let asciiSum = 0;
        if (isNaN(numericKey)) {
            for (let i = 0; i < String(val).length; i++) {
                asciiSum += String(val).charCodeAt(i);
            }
        } else {
            asciiSum = numericKey;
        }
        let index = asciiSum % size;

        recordStep(0, `Starting insertion of key "${val}". Calculating hash: sum(ASCII) = ${asciiSum}.`, { key: val }, {});
        recordStep(1, `Calculate slot: hash % size = ${asciiSum} % ${size} = ${index}.`, { key: val, index }, {});

        let newNode = { id: generateNodeId(), val: val, next: null };

        if (!tableCopy[index]) {
            tableCopy[index] = newNode;
            recordStep(3, `Slot ${index} is empty (None).`, { key: val, index, new_node: val }, {});
            recordStep(4, `Insere node as cabeça (head) da lista ligada in slot ${index}.`, { key: val, index, new_node: val }, { nodes: [newNode.id] });
        } else {
            let curr = tableCopy[index];
            recordStep(6, `Slot ${index} already contains elements. Set curr = table[${index}].`, { key: val, index, curr }, {});

            let prev = null;
            let dupFound = false;

            while (curr) {
                recordStep(8, `Check if current key (${curr.val}) is equal to the new one (${val}).`, { key: val, index, curr }, { nodes: [curr.id] });
                if (curr.val === val) {
                    dupFound = true;
                    recordStep(9, `Key duplicada found! Nenhuma ação necessária.`, { key: val, index, curr }, {});
                    break;
                }
                
                if (!curr.next) {
                    prev = curr;
                    curr = null;
                    break;
                }
                prev = curr;
                curr = curr.next;
                recordStep(10, `Advance curr = curr.next.`, { key: val, index, curr }, {});
            }

            if (!dupFound) {
                prev.next = newNode;
                recordStep(11, `End of list reached. Set curr.next = Node(${val}).`, { key: val, index, curr: prev, new_node: val }, { nodes: [newNode.id] });
            }
        }

        return { steps, finalTable: tableCopy };
    }
};






const TrieSimulator = {
    getSearchSteps: function(root, word) {
        let steps = []; let curr = root;
        function recordStep(explanation, vars, highlights) {
            let layout = TrieSimulator.getLayout(root, 400, 80, 800);
            layout.nodes.forEach(n => { if (highlights.nodes && highlights.nodes.includes(n.id)) n.highlighted = true; if (vars.curr && vars.curr.id === n.id) n.isActive = true; });
            steps.push({ pseudocodeLine: 0, explanation, variables: vars, callStack: [`trie_search(root, '${word}')`], layout });
        }
        recordStep(`Starting search for "${word}"`, { curr: null, word }, {});
        for (let i = 0; i < word.length; i++) {
            let char = word[i];
            recordStep(`Searching character '${char}'.`, { curr, char }, { nodes: [curr.id] });
            if (curr.children[char]) { curr = curr.children[char]; recordStep(`Character found. Advance.`, { curr, char }, { nodes: [curr.id] }); }
            else { recordStep(`Caractere '${char}' not found. Word does not exist in Trie.`, { curr }, {}); return { steps }; }
        }
        if (curr.isEnd) recordStep(`End of word reached. Word "${word}" foi found!`, { curr }, { nodes: [curr.id] });
        else recordStep(`End of word reached, but isEnd is false. Word "${word}" is only a prefix.`, { curr }, { nodes: [curr.id] });
        return { steps };
    },
    pseudocode: [
        "def trie_insert(root, word):",
        "    curr = root",
        "    for char in word:",
        "        if char not in curr.children:",
        "            curr.children[char] = TrieNode(char)",
        "        curr = curr.children[char]",
        "    curr.is_end_of_word = True"
    ],

    
    getLayout: function(node, x = 400, y = 80, width = 450) {
        let nodes = [];
        let links = [];

        nodes.push({
            id: node.id,
            label: node.char || 'Root',
            x: x,
            y: y,
            type: 'circle',
            styleClass: node.isEnd ? 'highlighted' : '',
            extraLabel: node.isEnd ? '★' : ''
        });

        let childrenKeys = Object.keys(node.children);
        if (childrenKeys.length > 0) {
            let step = width / childrenKeys.length;
            let startX = x - width / 2 + step / 2;

            childrenKeys.forEach((key, index) => {
                let child = node.children[key];
                let childX = startX + index * step;
                let childY = y + 70;

                let childLayout = TrieSimulator.getLayout(child, childX, childY, step);
                nodes = nodes.concat(childLayout.nodes);
                links = links.concat(childLayout.links);

                links.push({
                    id: `link-${node.id}-${child.id}`,
                    from: node.id,
                    to: child.id
                });
            });
        }

        return { nodes, links };
    },

    getInsertionSteps: function(root, word) {
        let steps = [];
        
        
        function copyTrie(node) {
            if (!node) return null;
            let n = {
                id: node.id,
                char: node.char,
                isEnd: node.isEnd,
                children: {}
            };
            for (let k in node.children) {
                n.children[k] = copyTrie(node.children[k]);
            }
            return n;
        }

        let tree = copyTrie(root) || { id: generateNodeId(), char: '', isEnd: false, children: {} };
        word = String(word).trim().toLowerCase();

        function recordStep(lineIndex, explanation, vars, highlights) {
            let layout = TrieSimulator.getLayout(tree, 400, 80, 800);
            
            layout.nodes.forEach(n => {
                if (highlights.nodes && highlights.nodes.includes(n.id)) n.highlighted = true;
                if (vars.curr && vars.curr.id === n.id) n.isActive = true;
            });

            layout.links.forEach(l => {
                if (highlights.links && highlights.links.includes(l.id)) l.highlighted = true;
            });

            let variablesList = {};
            if (vars.char) variablesList['char'] = `'${vars.char}'`;
            if (vars.curr) variablesList['curr'] = `TrieNode('${vars.curr.char || 'Root'}')`;
            if (vars.word) variablesList['word'] = `"${vars.word}"`;

            steps.push({
                pseudocodeLine: lineIndex,
                explanation: explanation,
                variables: variablesList,
                callStack: [`trie_insert(root, "${word}")`],
                layout: layout
            });
        }

        recordStep(0, `Starting insertion of word "${word}" in Trie.`, { word }, {});

        let curr = tree;
        recordStep(1, `Set curr = root.`, { curr, word }, {});

        
        function findInTree(node, pathChars) {
            let temp = node;
            for (let c of pathChars) {
                if (temp && temp.children[c]) {
                    temp = temp.children[c];
                } else {
                    return null;
                }
            }
            return temp;
        }

        let currentPath = [];

        for (let i = 0; i < word.length; i++) {
            let char = word[i];
            recordStep(2, `Advance loop. Current character char = '${char}'.`, { curr, char, word }, {});

            if (!curr.children[char]) {
                let newId = generateNodeId();
                curr.children[char] = {
                    id: newId,
                    char: char,
                    isEnd: false,
                    children: {}
                };
                
                
                curr = curr.children[char];
                currentPath.push(char);

                recordStep(4, `Caractere '${char}' is not in children. Create new TrieNode('${char}').`, { curr, char, word }, { nodes: [newId] });
            } else {
                curr = curr.children[char];
                currentPath.push(char);
                
                recordStep(5, `Caractere '${char}' already exists. Advance curr to it.`, { curr, char, word }, { nodes: [curr.id] });
            }
        }

        curr.isEnd = true;
        recordStep(6, `End of word reached. Mark final node '${curr.char}' as término de palavra (is_end_of_word = True).`, { curr, word }, { nodes: [curr.id] });

        return { steps, finalTree: tree };
    }
};





const PatriciaTrieSimulator = {
    pseudocode: [
        "def patricia_insert(node, word):",
        "    # 1. Encontra maior prefixo comum",
        "    prefix, suffix_node, suffix_word = split_prefix(node, word)",
        "    if prefix == word: # Prefix exato",
        "        node.is_word = True",
        "    elif prefix is matching some edge:",
        "        # Divide aresta existente",
        "        split_node(edge, prefix, suffix_node, suffix_word)",
        "    else:",
        "        # Insere nova ramificação/aresta",
        "        node.children[word] = PatriciaNode(word)"
    ],

    
    getSearchSteps: function(root, word) {
        let steps = [];
        let curr = root;
        let originalWord = word;
        function recordStep(explanation, vars, highlights) {
            let layout = PatriciaTrieSimulator.getLayout(root, 400, 80, 1200);
            layout.nodes.forEach(n => {
                if (highlights.nodes && highlights.nodes.includes(n.id)) n.highlighted = true;
                if (vars.curr && vars.curr.id === n.id) n.isActive = true;
            });
            steps.push({ pseudocodeLine: 0, explanation, variables: vars, callStack: [`patricia_search(root, "${originalWord}")`], layout });
        }
        function getCommonPrefix(s1, s2) { let i = 0; while (i < s1.length && i < s2.length && s1[i] === s2[i]) i++; return s1.substring(0, i); }
        recordStep(`Starting search for "${word}" in Patricia Trie.`, { word, curr: root }, { nodes: [root.id] });
        while (word.length > 0) {
            let matchedEdge = null;
            let common = "";
            for (let edge in curr.children) {
                let cp = getCommonPrefix(edge, word);
                if (cp.length > 0) { matchedEdge = edge; common = cp; break; }
            }
            if (!matchedEdge) {
                recordStep(`Nenhuma aresta coincide with "${word}". Word not found.`, { word, curr }, { nodes: [curr.id] });
                return { steps };
            }
            let nextNode = curr.children[matchedEdge];
            recordStep(`Encontrado prefixo comum "${common}" on edge "${matchedEdge}".`, { word, curr }, { nodes: [nextNode.id] });
            if (common === matchedEdge) {
                word = word.substring(common.length);
                curr = nextNode;
                if (word.length === 0) break;
                recordStep(`Edge fully matched. Searching remainder: "${word}".`, { word, curr }, { nodes: [curr.id] });
            } else {
                recordStep(`Prefix "${common}" does not cover entire edge "${matchedEdge}". Word not found.`, { word, curr }, { nodes: [curr.id] });
                return { steps };
            }
        }
        if (curr.isEnd) {
            recordStep(`Busca concluída! Node final é término de palavra. Encontrada: "${originalWord}".`, { word: originalWord, curr }, { nodes: [curr.id] });
        } else {
            recordStep(`Search completed, but node is not end of word. Not found.`, { word: originalWord, curr }, { nodes: [curr.id] });
        }
        return { steps };
    },
    getLayout: function(node, x = 400, y = 80, width = 1200, edgeText = '') {
        let nodes = [];
        let links = [];

        let labelText = node.isRoot ? 'Root' : edgeText;
        if (node.isEnd) labelText += ' ★';

        let nodeWidth = Math.max(60, labelText.length * 9 + 20);
        let nodeHeight = 35;

        let rectX = x - nodeWidth / 2;
        let rectY = y - nodeHeight / 2;

        nodes.push({
            id: node.id,
            label: labelText,
            x: rectX,
            y: rectY,
            width: nodeWidth,
            height: nodeHeight,
            type: 'rect',
            styleClass: node.isEnd ? 'highlighted' : ''
        });

        let childrenKeys = Object.keys(node.children);
        if (childrenKeys.length > 0) {
            let step = width / childrenKeys.length;
            let startX = x - width / 2 + step / 2;

            childrenKeys.forEach((key, index) => {
                let child = node.children[key];
                let childX = startX + index * step;
                let childY = y + 100;

                let childLayout = PatriciaTrieSimulator.getLayout(child, childX, childY, step, key);
                nodes = nodes.concat(childLayout.nodes);
                links = links.concat(childLayout.links);

                let toCoords = { x: childX, y: childY - 35 / 2 };

                links.push({
                    id: `link-${node.id}-${child.id}`,
                    from: node.id,
                    to: child.id,
                    fromCoords: { x: x, y: rectY + nodeHeight },
                    toCoords: toCoords
                });
            });
        }

        return { nodes, links };
    },

    getInsertionSteps: function(root, word) {
        let steps = [];
        word = String(word).trim().toLowerCase();

        
        function copyPatricia(node) {
            if (!node) return null;
            let n = {
                id: node.id,
                val: node.val,
                isEnd: node.isEnd,
                isRoot: node.isRoot,
                children: {}
            };
            for (let k in node.children) {
                n.children[k] = copyPatricia(node.children[k]);
            }
            return n;
        }

        let tree = copyPatricia(root) || { id: generateNodeId(), val: '', isEnd: false, isRoot: true, children: {} };

        function recordStep(lineIndex, explanation, vars, highlights) {
            let layout = PatriciaTrieSimulator.getLayout(tree, 400, 80, 1200);
            
            layout.nodes.forEach(n => {
                if (highlights.nodes && highlights.nodes.includes(n.id)) n.highlighted = true;
                if (vars.curr && vars.curr.id === n.id) n.isActive = true;
            });

            layout.links.forEach(l => {
                if (highlights.links && highlights.links.includes(l.id)) l.highlighted = true;
            });

            let variablesList = {};
            if (vars.word) variablesList['word'] = `"${vars.word}"`;
            if (vars.prefix) variablesList['prefix'] = `"${vars.prefix}"`;
            if (vars.edge) variablesList['edge'] = `"${vars.edge}"`;

            steps.push({
                pseudocodeLine: lineIndex,
                explanation: explanation,
                variables: variablesList,
                callStack: [`patricia_insert(root, "${word}")`],
                layout: layout
            });
        }

        recordStep(0, `Iniciando inserção na Patricia Trie: "${word}"`, { word }, {});

        
        function getCommonPrefix(s1, s2) {
            let i = 0;
            while (i < s1.length && i < s2.length && s1[i] === s2[i]) i++;
            return s1.substring(0, i);
        }

        
        
        let curr = tree;
        let inserted = false;

        while (!inserted) {
            let matchedEdge = null;
            let common = "";

            for (let edge in curr.children) {
                let cp = getCommonPrefix(edge, word);
                if (cp.length > 0) {
                    matchedEdge = edge;
                    common = cp;
                    break;
                }
            }

            if (!matchedEdge) {
                
                let newNode = { id: generateNodeId(), val: word, isEnd: true, children: {} };
                curr.children[word] = newNode;
                recordStep(10, `Nenhum prefixo coincide with as arestas existentes. Cria nova aresta "${word}".`, { curr, word }, { nodes: [newNode.id] });
                inserted = true;
            } else {
                let nextNode = curr.children[matchedEdge];
                recordStep(2, `Encontrado prefixo comum "${common}" on edge "${matchedEdge}".`, { curr, word, prefix: common, edge: matchedEdge }, { nodes: [nextNode.id] });

                if (common === matchedEdge) {
                    
                    word = word.substring(common.length);
curr = nextNode;
if (word.length === 0) { curr.isEnd = true; recordStep(1, `Aresta corresponde 100% ao prefixo. Node marcado as final.`, { curr }, { nodes: [curr.id] }); inserted = true; break; }
recordStep(1, `Edge matches prefix 100%. Advance and reduce word to "${word}".`, { curr, word }, {});
                } else {
                    
                    let suffixEdge = matchedEdge.substring(common.length);
                    let suffixWord = word.substring(common.length);

                    
                    let splitNode = {
                        id: generateNodeId(),
                        val: '',
                        isEnd: false,
                        children: {}
                    };

                    
                    splitNode.children[suffixEdge] = nextNode;
                    
                    
                    let newNode = null;
                    if (suffixWord.length > 0) {
                        newNode = { id: generateNodeId(), val: suffixWord, isEnd: true, children: {} };
                        splitNode.children[suffixWord] = newNode;
                    } else {
                        
                        splitNode.isEnd = true;
                    }

                    
                    delete curr.children[matchedEdge];
                    curr.children[common] = splitNode;

                    recordStep(7, `Case 2: Split edge "${matchedEdge}" in "${common}". Create sub-edges "${suffixEdge}" e "${suffixWord || 'End'}".`, { curr, prefix: common, edge: matchedEdge }, { nodes: [splitNode.id] });
                    inserted = true;
                }
            }
        }

        return { steps, finalTree: tree };
    }
};





const SinglyLinkedListSimulator = {
    pseudocode: [
        "def insert_singly(head, val):",
        "    new_node = Node(val)",
        "    if head is None:",
        "        head = new_node",
        "        return head",
        "    curr = head",
        "    while curr.next is not None:",
        "        curr = curr.next",
        "    curr.next = new_node",
        "    return head"
    ],

    
    getSearchSteps: function(list, val) {
        let steps = [];
        let simulator = this;
        function recordStep(explanation, vars, highlights) {
            let layout = simulator.getLayout(list);
            layout.nodes.forEach(n => {
                if (highlights.nodes && highlights.nodes.includes(n.id)) n.highlighted = true;
                if (vars.curr && vars.curr.id === n.id) n.isActive = true;
            });
            steps.push({ pseudocodeLine: 0, explanation, variables: vars, callStack: [`list_search(list, ${val})`], layout });
        }
        recordStep(`Starting search for value ${val}.`, { val }, {});
        for (let i = 0; i < list.length; i++) {
            let curr = list[i];
            recordStep(`Analyzing position ${i} (value: ${curr.val}).`, { val, i, curr }, { nodes: [curr.id] });
            if (String(curr.val) === String(val)) {
                recordStep(`Value ${val} found at position ${i}!`, { val, i, curr }, { nodes: [curr.id] });
                return { steps };
            }
        }
        recordStep(`End atingido. Value ${val} not found.`, { val }, {});
        return { steps };
    },
    getLayout: function(listArray) {
        let nodes = [];
        let links = [];

        listArray.forEach((node, index) => {
            let x = 120 + index * 150;
            let y = 200;

            nodes.push({
                id: node.id,
                label: String(node.val),
                x: x,
                y: y,
                type: 'rect',
                width: 70,
                height: 45
            });

            if (index < listArray.length - 1) {
                links.push({
                    id: `link-${node.id}-${listArray[index+1].id}`,
                    from: node.id,
                    to: listArray[index+1].id,
                    label: 'next'
                });
            }
        });

        
        if (listArray.length > 0) {
            let lastNode = listArray[listArray.length - 1];
            let groundId = `ground-${lastNode.id}`;
            nodes.push({
                id: groundId,
                x: 120 + listArray.length * 150 - 30, 
                y: 200 + 22, 
                type: 'ground'
            });
            links.push({
                id: `link-${lastNode.id}-${groundId}`,
                from: lastNode.id,
                to: groundId,
                label: 'next'
            });
        }

        return { nodes, links };
    },

    getInsertionSteps: function(headArray, val) {
        let steps = [];
        
        
        let listCopy = (headArray || []).map(item => ({ id: item.id, val: item.val }));

        function recordStep(lineIndex, explanation, vars, highlights, deletedLinks = []) {
            let layout = SinglyLinkedListSimulator.getLayout(listCopy);
            
            
            layout.nodes.forEach(n => {
                if (highlights.nodes && highlights.nodes.includes(n.id)) n.highlighted = true;
                if (vars.curr && vars.curr.id === n.id) n.isActive = true;
            });

            layout.links.forEach(l => {
                if (highlights.links && highlights.links.includes(l.id)) l.highlighted = true;
            });

            
            if (vars.new_node_obj && !listCopy.find(x => x.id === vars.new_node_obj.id)) {
                layout.nodes.push({
                    id: vars.new_node_obj.id,
                    label: String(vars.new_node_obj.val),
                    x: 200,
                    y: 320,
                    type: 'rect',
                    width: 70,
                    height: 45,
                    highlighted: true
                });
            }

            deletedLinks.forEach(dl => {
                layout.links.push({
                    id: dl.id || `deleted-${dl.from}-${dl.to}`,
                    from: dl.from,
                    to: dl.to,
                    label: dl.label,
                    styleClass: 'delete'
                });
            });

            let variablesList = {};
            if (vars.curr) variablesList['curr'] = `Node(${vars.curr.val})`;
            if (vars.new_node) variablesList['new_node'] = `Node(${vars.new_node})`;
            if (vars.head) variablesList['head'] = `Node(${vars.head.val})`;

            steps.push({
                pseudocodeLine: lineIndex,
                explanation: explanation,
                variables: variablesList,
                callStack: [`insert_singly(head, ${val})`],
                layout: layout
            });
        }

        let newNodeObj = { id: generateNodeId(), val: val };

        recordStep(0, `Starting insertion of value ${val}.`, {}, {});
        recordStep(1, `Instantiate new node Node(${val}).`, { new_node: val, new_node_obj: newNodeObj }, {});

        if (listCopy.length === 0) {
            listCopy.push(newNodeObj);
            recordStep(2, `List head is None.`, { new_node: val, new_node_obj: newNodeObj }, {});
            recordStep(3, `Empty list. Head points to new node.`, { head: newNodeObj, new_node: val, new_node_obj: newNodeObj }, { nodes: [newNodeObj.id] });
        } else {
            let curr = listCopy[0];
            recordStep(5, `List not empty. Set curr = head.`, { curr, head: listCopy[0], new_node: val, new_node_obj: newNodeObj }, {});

            let index = 0;
            while (index < listCopy.length - 1) {
                recordStep(6, `Check: curr.next is not None.`, { curr, new_node: val, new_node_obj: newNodeObj }, {});
                
                let nextNode = listCopy[index + 1];
                curr = nextNode;
                index++;
                recordStep(7, `Advance pointer: curr = curr.next.`, { curr, new_node: val, new_node_obj: newNodeObj }, { nodes: [curr.id] });
            }

            recordStep(6, `End da lista atingido (curr.next é None).`, { curr, new_node: val, new_node_obj: newNodeObj }, {});
            
            
            listCopy.push(newNodeObj);
            recordStep(8, `Redirect pointer: curr.next = new_node.`, { curr, new_node: val }, { links: [`link-${curr.id}-${newNodeObj.id}`] });
        }

        recordStep(9, `Return head. Insertion completed!`, { head: listCopy[0] }, {});

        return { steps, finalList: listCopy };
    }
};





const DoublyLinkedListSimulator = {
    pseudocode: [
        "def insert_doubly(head, val):",
        "    new_node = Node(val)",
        "    if head is None:",
        "        head = new_node",
        "        return head",
        "    curr = head",
        "    while curr.next is not None:",
        "        curr = curr.next",
        "    curr.next = new_node",
        "    new_node.prev = curr",
        "    return head"
    ],

    
    getSearchSteps: function(list, val) {
        let steps = [];
        let simulator = this;
        function recordStep(explanation, vars, highlights) {
            let layout = simulator.getLayout(list);
            layout.nodes.forEach(n => {
                if (highlights.nodes && highlights.nodes.includes(n.id)) n.highlighted = true;
                if (vars.curr && vars.curr.id === n.id) n.isActive = true;
            });
            steps.push({ pseudocodeLine: 0, explanation, variables: vars, callStack: [`list_search(list, ${val})`], layout });
        }
        recordStep(`Starting search for value ${val}.`, { val }, {});
        for (let i = 0; i < list.length; i++) {
            let curr = list[i];
            recordStep(`Analyzing position ${i} (value: ${curr.val}).`, { val, i, curr }, { nodes: [curr.id] });
            if (String(curr.val) === String(val)) {
                recordStep(`Value ${val} found at position ${i}!`, { val, i, curr }, { nodes: [curr.id] });
                return { steps };
            }
        }
        recordStep(`End atingido. Value ${val} not found.`, { val }, {});
        return { steps };
    },
    getLayout: function(listArray) {
        let nodes = [];
        let links = [];

        listArray.forEach((node, index) => {
            let x = 120 + index * 160;
            let y = 200;

            nodes.push({
                id: node.id,
                label: String(node.val),
                x: x,
                y: y,
                type: 'rect',
                width: 75,
                height: 45
            });

            if (index < listArray.length - 1) {
                
                links.push({
                    id: `link-fwd-${node.id}-${listArray[index+1].id}`,
                    from: node.id,
                    to: listArray[index+1].id,
                    label: 'next',
                    styleClass: 'fwd-pointer'
                });
                
                links.push({
                    id: `link-prev-${listArray[index+1].id}-${node.id}`,
                    from: listArray[index+1].id,
                    to: node.id,
                    label: 'prev',
                    styleClass: 'prev-pointer'
                });
            }
        });

        
        if (listArray.length > 0) {
            
            let headNode = listArray[0];
            let headGroundId = `ground-prev-${headNode.id}`;
            nodes.push({
                id: headGroundId,
                x: 120 - 45, 
                y: 200 + 22,
                type: 'ground'
            });
            links.push({
                id: `link-prev-${headNode.id}-${headGroundId}`,
                from: headNode.id,
                to: headGroundId,
                label: 'prev',
                styleClass: 'prev-pointer'
            });

            
            let tailNode = listArray[listArray.length - 1];
            let tailGroundId = `ground-next-${tailNode.id}`;
            nodes.push({
                id: tailGroundId,
                x: 120 + listArray.length * 160 - 30, 
                y: 200 + 22,
                type: 'ground'
            });
            links.push({
                id: `link-fwd-${tailNode.id}-${tailGroundId}`,
                from: tailNode.id,
                to: tailGroundId,
                label: 'next',
                styleClass: 'fwd-pointer'
            });
        }

        return { nodes, links };
    },

    getInsertionSteps: function(headArray, val) {
        let steps = [];
        let listCopy = (headArray || []).map(item => ({ id: item.id, val: item.val }));

        function recordStep(lineIndex, explanation, vars, highlights, deletedLinks = []) {
            let layout = DoublyLinkedListSimulator.getLayout(listCopy);
            
            layout.nodes.forEach(n => {
                if (highlights.nodes && highlights.nodes.includes(n.id)) n.highlighted = true;
                if (vars.curr && vars.curr.id === n.id) n.isActive = true;
            });

            layout.links.forEach(l => {
                if (highlights.links && highlights.links.includes(l.id)) l.highlighted = true;
            });

            if (vars.new_node_obj && !listCopy.find(x => x.id === vars.new_node_obj.id)) {
                layout.nodes.push({
                    id: vars.new_node_obj.id,
                    label: String(vars.new_node_obj.val),
                    x: 200,
                    y: 320,
                    type: 'rect',
                    width: 75,
                    height: 45,
                    highlighted: true
                });
            }

            deletedLinks.forEach(dl => {
                layout.links.push({
                    id: dl.id || `deleted-${dl.from}-${dl.to}`,
                    from: dl.from,
                    to: dl.to,
                    label: dl.label,
                    styleClass: 'delete'
                });
            });

            let variablesList = {};
            if (vars.curr) variablesList['curr'] = `Node(${vars.curr.val})`;
            if (vars.new_node) variablesList['new_node'] = `Node(${vars.new_node})`;
            if (vars.head) variablesList['head'] = `Node(${vars.head.val})`;

            steps.push({
                pseudocodeLine: lineIndex,
                explanation: explanation,
                variables: variablesList,
                callStack: [`insert_doubly(head, ${val})`],
                layout: layout
            });
        }

        let newNodeObj = { id: generateNodeId(), val: val };

        recordStep(0, `Starting insertion in Doubly Linked List: ${val}`, {}, {});
        recordStep(1, `Cria novo node with ponteiros prev=None e next=None.`, { new_node: val, new_node_obj: newNodeObj }, {});

        if (listCopy.length === 0) {
            listCopy.push(newNodeObj);
            recordStep(2, `Empty list (head is None).`, { new_node: val, new_node_obj: newNodeObj }, {});
            recordStep(3, `Head points to new node.`, { head: newNodeObj, new_node: val, new_node_obj: newNodeObj }, { nodes: [newNodeObj.id] });
        } else {
            let curr = listCopy[0];
            recordStep(5, `List not empty. Set curr = head.`, { curr, head: listCopy[0], new_node: val, new_node_obj: newNodeObj }, {});

            let index = 0;
            while (index < listCopy.length - 1) {
                recordStep(6, `Check: curr.next is not None.`, { curr, new_node: val, new_node_obj: newNodeObj }, {});
                let nextNode = listCopy[index + 1];
                curr = nextNode;
                index++;
                recordStep(7, `Advance curr = curr.next.`, { curr, new_node: val, new_node_obj: newNodeObj }, { nodes: [curr.id] });
            }

            recordStep(6, `End da lista atingido.`, { curr, new_node: val, new_node_obj: newNodeObj }, {});
            
            
            listCopy.push(newNodeObj);
            recordStep(8, `Associate: curr.next = new_node.`, { curr, new_node: val }, { links: [`link-fwd-${curr.id}-${newNodeObj.id}`] });
            
            
            recordStep(9, `Associate pointer back: new_node.prev = curr.`, { curr, new_node: val }, { links: [`link-prev-${newNodeObj.id}-${curr.id}`] });
        }

        recordStep(10, `Return head.`, { head: listCopy[0] }, {});

        return { steps, finalList: listCopy };
    }
};






const ListArraySimulator = {
    getSearchSteps: function(arrData, val) {
        let steps = []; let capacity = Math.max(6, arrData.length);
        function recordStep(explanation, vars, highlights) {
            let layout = ListArraySimulator.getLayout(arrData, capacity);
            layout.nodes.forEach(n => { if (highlights.nodes && highlights.nodes.includes(n.id)) n.highlighted = true; if (vars.curr && vars.curr.id === n.id) n.isActive = true; });
            steps.push({ pseudocodeLine: 0, explanation, variables: vars, callStack: [`array_search(arr, ${val})`], layout });
        }
        recordStep(`Starting linear search for ${val}`, { index: 0 }, {});
        for (let i = 0; i < arrData.length; i++) {
            recordStep(`Comparing índice ${i} (${arrData[i].val}) with ${val}`, { index: i, curr: arrData[i] }, { nodes: [arrData[i].id] });
            if (arrData[i].val == val) { recordStep(`Found at index ${i}!`, { index: i, curr: arrData[i] }, { nodes: [arrData[i].id] }); return { steps }; }
        }
        recordStep(`Not found no array.`, { index: arrData.length }, {}); return { steps };
    },
    pseudocode: [
        "def insert_list(arr, val):",
        "    if arr.length == capacity:",
        "        arr = resize_and_copy(arr) # Dobra capacidade",
        "    arr.append(val)",
        "    return arr"
    ],

    getLayout: function(arr, capacity) {
        let nodes = [];
        let links = [];

        for (let i = 0; i < capacity; i++) {
            let hasValue = i < arr.length;
            let val = hasValue ? arr[i].val : '';
            let id = hasValue ? arr[i].id : `cell-empty-${i}`;

            nodes.push({
                id: id,
                label: String(val),
                x: 100 + i * 75,
                y: 200,
                type: 'rect',
                width: 70,
                height: 50,
                styleClass: hasValue ? '' : 'array-cell', 
                index: i 
            });
        }

        return { nodes, links };
    },

    getInsertionSteps: function(arrData, val, capacity = 6) {
        let steps = [];
        let arrCopy = (arrData || []).map(x => ({ id: x.id, val: x.val }));
        let currentCapacity = Math.max(capacity, arrCopy.length);

        function recordStep(lineIndex, explanation, vars, highlights) {
            let layout = ListArraySimulator.getLayout(arrCopy, currentCapacity);
            
            layout.nodes.forEach(n => {
                if (highlights.nodes && highlights.nodes.includes(n.id)) n.highlighted = true;
                if (vars.activeIdx !== undefined && n.index === vars.activeIdx) n.isActive = true;
            });

            let variablesList = {};
            variablesList['len'] = String(arrCopy.length);
            variablesList['capacity'] = String(currentCapacity);
            if (vars.val) variablesList['val'] = String(vars.val);

            steps.push({
                pseudocodeLine: lineIndex,
                explanation: explanation,
                variables: variablesList,
                callStack: [`insert_list(arr, ${val})`],
                layout: layout
            });
        }

        recordStep(0, `Starting insertion in List/Array.`, { val }, {});
        recordStep(1, `Check current capacity: size = ${arrCopy.length}, capacity = ${currentCapacity}.`, { val }, {});

        if (arrCopy.length === currentCapacity) {
            let oldCap = currentCapacity;
            currentCapacity = oldCap * 2;
            
            recordStep(2, `Capacity exhausted! Doubling array size from ${oldCap} to ${currentCapacity}.`, { val }, {});
            
            
            let copiedIds = arrCopy.map(x => x.id);
            recordStep(2, `Novos blocos alocados na memória. Valuees copiados with success.`, { val }, { nodes: copiedIds });
        }

        let newId = generateNodeId();
        let newElement = { id: newId, val: val };
        arrCopy.push(newElement);

        recordStep(3, `Add value ${val} at free index: ${arrCopy.length - 1}.`, { val, activeIdx: arrCopy.length - 1 }, { nodes: [newId] });
        recordStep(4, `Return updated array.`, {}, {});

        return { steps, finalList: arrCopy, finalCapacity: currentCapacity };
    }
};


window.BSTSimulator = BSTSimulator;
window.AVLSimulator = AVLSimulator;
window.RBSimulator = RBSimulator;
window.HashTableSimulator = HashTableSimulator;
window.TrieSimulator = TrieSimulator;
window.PatriciaTrieSimulator = PatriciaTrieSimulator;
window.SinglyLinkedListSimulator = SinglyLinkedListSimulator;
window.DoublyLinkedListSimulator = DoublyLinkedListSimulator;
window.ListArraySimulator = ListArraySimulator;





const BTreeSimulator = {
    pseudocode: [
        "def btree_insert(root, val, order):",
        "    node = find_leaf(root, val)",
        "    insert_em_node(node, val)",
        "    while len(node.keys) == order:",
        "        left, right, mid = split_node(node)",
        "        if node == root:",
        "            root = new_root(left, mid, right)",
        "            break",
        "        else:",
        "            node = node.parent",
        "            insert_em_node(node, mid, left, right)"
    ],

    getLayout: function(node, x = 400, y = 80, width = 800) {
        if (!node) return { nodes: [], links: [] };
        
        let nodes = [];
        let links = [];

        
        let cells = [];
        for (let i = 0; i < node.keys.length; i++) {
            cells.push({ type: 'ptr', name: `p${i}` });
            cells.push({ type: 'val', value: node.keys[i], label: '' });
        }
        cells.push({ type: 'ptr', name: `p${node.keys.length}` });

        let nodeWidth = cells.length * 40;
        let nodeHeight = 40;

        nodes.push({
            id: node.id,
            label: '',
            x: x - nodeWidth / 2,
            y: y - nodeHeight / 2,
            width: nodeWidth,
            height: nodeHeight,
            type: 'ziviani-node',
            cells: cells,
            styleClass: node.highlighted ? 'highlighted' : '',
            isActive: node.isActive
        });

        if (node.children && node.children.length > 0) {
            let step = width / node.children.length;
            let startX = x - width / 2 + step / 2;

            node.children.forEach((child, index) => {
                let childX = startX + index * step;
                let childY = y + 100;

                let childLayout = BTreeSimulator.getLayout(child, childX, childY, step);
                nodes = nodes.concat(childLayout.nodes);
                links = links.concat(childLayout.links);

                
                let cellIndex = index * 2; 
                let cellX = cellIndex * 40;
                let fromCoords = {
                    x: (x - nodeWidth / 2) + cellX + 20,
                    y: y + nodeHeight / 2
                };
                
                let childWidth = (child.keys.length * 2 + 1) * 40;
                let toCoords = {
                    x: childX, 
                    y: childY - nodeHeight / 2
                };

                links.push({
                    id: `link-${node.id}-${child.id}`,
                    from: node.id,
                    to: child.id,
                    fromCoords: fromCoords,
                    toCoords: toCoords,
                    styleClass: child.highlightedLink ? 'highlighted' : ''
                });
            });
        }

        return { nodes, links };
    },

    getInsertionSteps: function(root, val, order) { val = parseInt(val);
        let steps = [];
        
        
        function copyBTree(node, parent = null) {
            if (!node) return null;
            let n = {
                id: node.id,
                keys: [...node.keys],
                isLeaf: node.isLeaf,
                children: [],
                parent: parent
            };
            if (node.children) {
                node.children.forEach(c => {
                    n.children.push(copyBTree(c, n));
                });
            }
            return n;
        }

        let tree = copyBTree(root);
        if (!tree) {
            tree = { id: generateNodeId(), keys: [], isLeaf: true, children: [], parent: null };
        }

        function recordStep(lineIndex, explanation, vars, highlights) {
            let layout = BTreeSimulator.getLayout(tree, 400, 80, 800);
            
            layout.nodes.forEach(n => {
                if (highlights.nodes && highlights.nodes.includes(n.id)) n.highlighted = true;
                if (vars.curr && vars.curr.id === n.id) n.isActive = true;
            });
            steps.push({
                pseudocodeLine: lineIndex,
                explanation: explanation,
                variables: { val: String(val) },
                callStack: [`btree_insert(root, ${val}, ${order})`],
                layout: layout
            });
        }

        recordStep(0, `Starting insertion of value ${val} na árvore de ordem ${order}.`, { curr: tree }, {});

        
        let curr = tree;
        while (!curr.isLeaf) {
            recordStep(1, `Procurando folha adequada. Analisandcurrent node.`, { curr }, { nodes: [curr.id] });
            let i = 0;
            while (i < curr.keys.length && val > curr.keys[i]) i++;
            curr = curr.children[i];
            recordStep(1, `Descendo to o filho de índice ${i}.`, { curr }, { nodes: [curr.id] });
        }

        
        recordStep(2, `Found leaf node. Inserting ${val}.`, { curr }, { nodes: [curr.id] });
        
        
        curr.keys.push(val);
        curr.keys.sort((a, b) => a - b);
        recordStep(2, `Value ${val} inserted in node.`, { curr }, { nodes: [curr.id] });

        
        while (curr.keys.length === order) {
            recordStep(3, `Node excedeu a ordem máxima (tem ${order} keys). Splitting.`, { curr }, { nodes: [curr.id] });
            
            let midIndex = Math.floor(order / 2);
            let midVal = curr.keys[midIndex];
            
            let leftNode = { id: generateNodeId(), keys: curr.keys.slice(0, midIndex), isLeaf: curr.isLeaf, children: [], parent: curr.parent };
            let rightNode = { id: generateNodeId(), keys: curr.keys.slice(midIndex + 1), isLeaf: curr.isLeaf, children: [], parent: curr.parent };
            
            if (!curr.isLeaf) {
                leftNode.children = curr.children.slice(0, midIndex + 1);
                rightNode.children = curr.children.slice(midIndex + 1);
                leftNode.children.forEach(c => c.parent = leftNode);
                rightNode.children.forEach(c => c.parent = rightNode);
            }

            if (!curr.parent) {
                
                let newRoot = { id: generateNodeId(), keys: [midVal], isLeaf: false, children: [leftNode, rightNode], parent: null };
                leftNode.parent = newRoot;
                rightNode.parent = newRoot;
                tree = newRoot;
                curr = newRoot; 
                recordStep(6, `Como era a root, criamos uma nova root with the value mediano ${midVal}.`, { curr }, { nodes: [newRoot.id, leftNode.id, rightNode.id] });
            } else {
                let parent = curr.parent;
                
                let childIdx = parent.children.indexOf(curr);
                
                
                let insertIdx = 0;
                while (insertIdx < parent.keys.length && midVal > parent.keys[insertIdx]) insertIdx++;
                parent.keys.splice(insertIdx, 0, midVal);
                
                
                parent.children.splice(childIdx, 1, leftNode, rightNode);
                
                curr = parent;
                recordStep(9, `Value mediano ${midVal} promoted to parent. Split completed.`, { curr }, { nodes: [parent.id, leftNode.id, rightNode.id] });
            }
        }
        
        recordStep(10, `Insertion completed!`, { curr: null }, {});

        
        function cleanParents(node) {
            if (!node) return;
            delete node.parent;
            if (node.children) node.children.forEach(cleanParents);
        }
        cleanParents(tree);

        return { steps, finalTree: tree };
    },

    getSearchSteps: function(root, val, order) { val = parseInt(val);
        let steps = [];
        let curr = root;

        function recordStep(explanation, vars, highlights) {
            let layout = BTreeSimulator.getLayout(root, 400, 80, 800);
            layout.nodes.forEach(n => {
                if (highlights.nodes && highlights.nodes.includes(n.id)) n.highlighted = true;
                if (vars.curr && vars.curr.id === n.id) n.isActive = true;
            });
            steps.push({ pseudocodeLine: 0, explanation, variables: vars, callStack: [`btree_search(root, ${val})`], layout });
        }

        recordStep(`Starting search for ${val}`, { curr: null, val: String(val) }, {});
        while (curr) {
            recordStep(`Analisandcurrent node...`, { curr, val: String(val) }, { nodes: [curr.id] });
            let i = 0;
            while (i < curr.keys.length && val > curr.keys[i]) i++;
            
            if (i < curr.keys.length && val === curr.keys[i]) {
                recordStep(`Value ${val} found at index ${i} of this node!`, { curr, val: String(val) }, { nodes: [curr.id] });
                return { steps };
            }
            
            if (curr.isLeaf) break;
            
            curr = curr.children[i];
            recordStep(`Value não encontrado neste node. Descendo to o filho no índice ${i}.`, { curr, val: String(val) }, { nodes: [curr.id] });
        }
        recordStep(`Folha atingida e valor not found. O valor ${val} does not exist in tree.`, { curr: null, val: String(val) }, {});
        return { steps };
    }
};

window.BTreeSimulator = BTreeSimulator;

window.RedBlackSimulator = RBSimulator;

const BPlusTreeSimulator = {
    insertPseudocode: [
        "def bplus_insert(root, val, order):",
        "    node = find_leaf(root, val)",
        "    insert_sorted(node.keys, val)",
        "    while len(node.keys) >= order:",
        "        if node.isLeaf:",
        "            left, right, promo = split_leaf(node)",
        "            left.next = right",
        "        else:",
        "            left, right, promo = split_internal(node)",
        "        if node == root:",
        "            root = Node(keys=[promo], children=[left, right])",
        "            break",
        "        node = node.parent",
        "        insert_internal(node, promo, right)"
    ],

    searchPseudocode: [
        "def bplus_search(root, val):",
        "    curr = root",
        "    while not curr.isLeaf:",
        "        idx = 0",
        "        while idx < len(curr.keys) and val >= curr.keys[idx]:",
        "            idx += 1",
        "        curr = curr.children[idx]",
        "    for i, k in enumerate(curr.keys):",
        "        if k == val:",
        "            return FOUND(curr, i)",
        "    return NOT_FOUND"
    ],

    deletePseudocode: [
        "def bplus_delete(root, val, order):",
        "    leaf = find_leaf(root, val)",
        "    if val not in leaf.keys: return NOT_FOUND",
        "    remove_key(leaf, val)",
        "    update_ancestors(root, val)",
        "    while len(node.keys) < min_keys:",
        "        if node == root:",
        "            if len(node.keys) == 0 and node.children:",
        "                root = node.children[0]",
        "            break",
        "        if can_borrow(left_sibling): borrow_left(node)",
        "        elif can_borrow(right_sibling): borrow_right(node)",
        "        else: merge(node, sibling); node = node.parent"
    ],

    updatePseudocode: [
        "def bplus_update(root, old_val, new_val, order):",
        "    leaf = find_leaf(root, old_val)",
        "    if old_val not in leaf.keys: return NOT_FOUND",
        "    if old_val == new_val: return SUCCESS",
        "    bplus_delete(root, old_val, order)",
        "    bplus_insert(root, new_val, order)",
        "    return SUCCESS"
    ],

    get pseudocode() {
        return this.insertPseudocode;
    },

    getLayout: function(root, x = 400, y = 80) {
        if (!root) return { nodes: [], links: [] };

        let nodes = [];
        let links = [];

        function computeWidth(node) {
            if (!node) return 0;
            let nodeWidth = node.isLeaf 
                ? Math.max((node.keys.length + 1) * 40, 80)
                : Math.max((node.keys.length * 2 + 1) * 40, 80);
            node._nodeWidth = nodeWidth;
            node._nodeHeight = 40;

            if (node.isLeaf || !node.children || node.children.length === 0) {
                node._subWidth = nodeWidth + 30;
                return node._subWidth;
            }

            let totalChildrenWidth = 0;
            node.children.forEach(c => {
                totalChildrenWidth += computeWidth(c);
            });
            node._subWidth = Math.max(nodeWidth + 30, totalChildrenWidth);
            return node._subWidth;
        }

        computeWidth(root);

        let rootX = Math.max(x, root._subWidth / 2 + 60);

        function assignPositions(node, curX, curY) {
            if (!node) return;
            node._x = curX;
            node._y = curY;

            if (!node.isLeaf && node.children && node.children.length > 0) {
                let totalChildWidth = node.children.reduce((acc, c) => acc + c._subWidth, 0);
                let currentLeft = curX - totalChildWidth / 2;
                node.children.forEach(child => {
                    let childCenter = currentLeft + child._subWidth / 2;
                    assignPositions(child, childCenter, curY + 100);
                    currentLeft += child._subWidth;
                });
            }
        }

        assignPositions(root, rootX, y);

        function collectNodes(node) {
            if (!node) return;

            let cells = [];
            if (node.isLeaf) {
                for (let i = 0; i < node.keys.length; i++) {
                    cells.push({ type: 'val', value: node.keys[i], label: 'val' });
                }
                cells.push({ type: 'ptr', name: 'next' });
            } else {
                for (let i = 0; i < node.keys.length; i++) {
                    cells.push({ type: 'ptr', name: `p${i}` });
                    cells.push({ type: 'val', value: node.keys[i], label: 'idx' });
                }
                cells.push({ type: 'ptr', name: `p${node.keys.length}` });
            }

            let styleClass = 'ziviani-rect';
            if (node.isLeaf) styleClass += ' bplus-leaf';
            if (node.highlighted) styleClass += ' highlighted';
            if (node.isActive) styleClass += ' active';

            nodes.push({
                id: node.id,
                label: '',
                x: node._x - node._nodeWidth / 2,
                y: node._y - node._nodeHeight / 2,
                width: node._nodeWidth,
                height: node._nodeHeight,
                type: 'ziviani-node',
                isLeaf: node.isLeaf,
                cells: cells,
                styleClass: styleClass,
                highlighted: node.highlighted,
                isActive: node.isActive
            });

            if (!node.isLeaf && node.children) {
                node.children.forEach((child, idx) => {
                    let cellIndex = idx * 2;
                    let cellX = cellIndex * 40;
                    let fromCoords = {
                        x: (node._x - node._nodeWidth / 2) + cellX + 20,
                        y: node._y + node._nodeHeight / 2
                    };
                    let toCoords = {
                        x: child._x,
                        y: child._y - child._nodeHeight / 2
                    };

                    links.push({
                        id: `link-${node.id}-${child.id}`,
                        from: node.id,
                        to: child.id,
                        fromCoords: fromCoords,
                        toCoords: toCoords,
                        styleClass: child.highlightedLink ? 'highlighted' : ''
                    });

                    collectNodes(child);
                });
            }
        }

        collectNodes(root);

        let leaves = [];
        function collectLeaves(node) {
            if (!node) return;
            if (node.isLeaf) leaves.push(node);
            else if (node.children) node.children.forEach(collectLeaves);
        }
        collectLeaves(root);

        for (let i = 0; i < leaves.length - 1; i++) {
            let leafA = leaves[i];
            let leafB = leaves[i + 1];
            let leafAWidth = leafA._nodeWidth;
            let leafBWidth = leafB._nodeWidth;

            let nextPortX = (leafA._x - leafAWidth / 2) + leafA.keys.length * 40 + 20;
            let nextPortY = leafA._y;
            let targetX = leafB._x - leafBWidth / 2;
            let targetY = leafB._y;

            links.push({
                id: `link-leaf-next-${leafA.id}-${leafB.id}`,
                from: leafA.id,
                to: leafB.id,
                fromCoords: { x: nextPortX, y: nextPortY },
                toCoords: { x: targetX, y: targetY },
                styleClass: (leafA.highlightedNext || leafB.highlightedNext) ? 'leaf-link highlighted' : 'leaf-link',
                label: 'next'
            });
        }

        return { nodes, links };
    },

    copyTree: function(root) {
        if (!root) return null;
        let oldToNew = new Map();

        function clone(node, parent = null) {
            if (!node) return null;
            let c = {
                id: node.id,
                isLeaf: !!node.isLeaf,
                keys: [...node.keys],
                children: [],
                parent: parent,
                next: null,
                prev: null
            };
            oldToNew.set(node, c);
            if (node.children) {
                node.children.forEach(child => {
                    c.children.push(clone(child, c));
                });
            }
            return c;
        }

        let newRoot = clone(root, null);

        for (let [oldNode, newNode] of oldToNew.entries()) {
            if (oldNode.isLeaf) {
                if (oldNode.next && oldToNew.has(oldNode.next)) {
                    newNode.next = oldToNew.get(oldNode.next);
                }
                if (oldNode.prev && oldToNew.has(oldNode.prev)) {
                    newNode.prev = oldToNew.get(oldNode.prev);
                }
            }
        }

        return newRoot;
    },

    cleanParents: function(node) {
        if (!node) return;
        delete node.parent;
        delete node._x;
        delete node._y;
        delete node._nodeWidth;
        delete node._nodeHeight;
        delete node._subWidth;
        delete node.highlighted;
        delete node.isActive;
        delete node.highlightedLink;
        delete node.highlightedNext;
        if (node.children) node.children.forEach(c => BPlusTreeSimulator.cleanParents(c));
    },

    getSearchSteps: function(root, val, order = 3) {
        val = parseInt(val);
        let steps = [];

        function recordStep(lineIndex, explanation, vars, highlights) {
            let displayTree = BPlusTreeSimulator.copyTree(root);
            if (displayTree) {
                function applyHighlights(n) {
                    if (!n) return;
                    if (highlights.nodes && highlights.nodes.includes(n.id)) n.highlighted = true;
                    if (vars.curr && vars.curr.id === n.id) n.isActive = true;
                    if (n.children) n.children.forEach(applyHighlights);
                }
                applyHighlights(displayTree);
            }
            let layout = BPlusTreeSimulator.getLayout(displayTree, 400, 80);
            steps.push({
                pseudocodeLine: lineIndex,
                explanation: explanation,
                variables: {
                    chave: String(val),
                    ordem: String(order),
                    ...vars
                },
                callStack: [`bplus_search(root, ${val})`],
                layout: layout
            });
        }

        if (!root) {
            recordStep(0, `Árvore B+ está vazia. Chave ${val} não encontrada.`, { status: "Vazia" }, {});
            return { steps };
        }

        recordStep(0, `Iniciando busca pela chave ${val} a partir da raiz.`, { curr: root }, { nodes: [root.id] });

        let curr = root;
        while (!curr.isLeaf) {
            recordStep(2, `Nó interno de roteamento analisado: chaves [${curr.keys.join(', ')}].`, { curr }, { nodes: [curr.id] });
            let idx = 0;
            while (idx < curr.keys.length && val >= curr.keys[idx]) {
                idx++;
            }
            let child = curr.children[idx];
            recordStep(5, `Na Árvore B+, chaves internas guiam a busca. Descendo para o filho no índice ${idx}.`, { curr: child, indiceFilho: String(idx) }, { nodes: [curr.id, child.id] });
            curr = child;
        }

        recordStep(6, `Nó folha atingido: [${curr.keys.join(', ')}]. Em Árvores B+, todos os registros residem nas folhas.`, { curr }, { nodes: [curr.id] });

        let foundIndex = -1;
        for (let i = 0; i < curr.keys.length; i++) {
            if (curr.keys[i] === val) {
                foundIndex = i;
                break;
            }
        }

        if (foundIndex !== -1) {
            recordStep(7, `Chave ${val} ENCONTRADA com sucesso no nó folha no índice ${foundIndex}!`, { curr, status: "Encontrada", indice: String(foundIndex) }, { nodes: [curr.id] });
        } else {
            recordStep(9, `Chave ${val} NÃO foi encontrada no nó folha. Como todas as chaves estão nas folhas, a chave não existe na árvore.`, { curr, status: "Não encontrada" }, { nodes: [curr.id] });
        }

        return { steps };
    },

    getInsertionSteps: function(root, val, order = 3) {
        val = parseInt(val);
        order = parseInt(order) || 3;
        let steps = [];

        let tree = BPlusTreeSimulator.copyTree(root);

        function recordStep(lineIndex, explanation, vars, highlights) {
            let displayTree = BPlusTreeSimulator.copyTree(tree);
            if (displayTree) {
                function applyHighlights(n) {
                    if (!n) return;
                    if (highlights.nodes && highlights.nodes.includes(n.id)) n.highlighted = true;
                    if (vars.curr && vars.curr.id === n.id) n.isActive = true;
                    if (highlights.nextLinks && highlights.nextLinks.includes(n.id)) n.highlightedNext = true;
                    if (n.children) n.children.forEach(applyHighlights);
                }
                applyHighlights(displayTree);
            }
            let layout = BPlusTreeSimulator.getLayout(displayTree, 400, 80);
            steps.push({
                pseudocodeLine: lineIndex,
                explanation: explanation,
                variables: {
                    chave: String(val),
                    ordem: String(order),
                    ...vars
                },
                callStack: [`bplus_insert(root, ${val}, ${order})`],
                layout: layout
            });
        }

        if (!tree) {
            tree = {
                id: generateNodeId(),
                isLeaf: true,
                keys: [val],
                children: [],
                next: null,
                prev: null,
                parent: null
            };
            recordStep(0, `Árvore vazia. Criando primeiro nó folha como raiz com a chave ${val}.`, { curr: tree }, { nodes: [tree.id] });
            BPlusTreeSimulator.cleanParents(tree);
            return { steps, finalTree: tree };
        }

        recordStep(0, `Iniciando inserção de ${val} na Árvore B+ de ordem ${order}.`, { curr: tree }, {});

        let curr = tree;
        while (!curr.isLeaf) {
            recordStep(1, `Descendo na árvore para localizar o nó folha adequado. Nó interno atual: [${curr.keys.join(', ')}].`, { curr }, { nodes: [curr.id] });
            let idx = 0;
            while (idx < curr.keys.length && val >= curr.keys[idx]) {
                idx++;
            }
            curr = curr.children[idx];
        }

        recordStep(1, `Nó folha localizado: [${curr.keys.join(', ')}]. Inserindo chave ${val}.`, { curr }, { nodes: [curr.id] });

        if (curr.keys.includes(val)) {
            recordStep(2, `A chave ${val} já existe neste nó folha. Nenhuma duplicação realizada.`, { curr }, { nodes: [curr.id] });
            BPlusTreeSimulator.cleanParents(tree);
            return { steps, finalTree: tree };
        }

        curr.keys.push(val);
        curr.keys.sort((a, b) => a - b);
        recordStep(2, `Chave ${val} inserida na folha. Chaves atuais do nó: [${curr.keys.join(', ')}].`, { curr }, { nodes: [curr.id] });

        while (curr.keys.length >= order) {
            recordStep(3, `Nó excedeu o limite máximo de chaves (${order - 1}). Tamanho atual: ${curr.keys.length}. Iniciando divisão (split)...`, { curr }, { nodes: [curr.id] });

            if (curr.isLeaf) {
                let splitIdx = Math.ceil(order / 2);
                let leftKeys = curr.keys.slice(0, splitIdx);
                let rightKeys = curr.keys.slice(splitIdx);
                let promoKey = rightKeys[0];

                let leftLeaf = curr;
                leftLeaf.keys = leftKeys;

                let rightLeaf = {
                    id: generateNodeId(),
                    isLeaf: true,
                    keys: rightKeys,
                    children: [],
                    next: leftLeaf.next,
                    prev: leftLeaf,
                    parent: leftLeaf.parent
                };

                if (leftLeaf.next) {
                    leftLeaf.next.prev = rightLeaf;
                }
                leftLeaf.next = rightLeaf;

                recordStep(5, `Folha dividida! Esquerda: [${leftKeys.join(', ')}], Direita: [${rightKeys.join(', ')}]. Chave promotora ${promoKey} (cópia) subirá para o pai. Ponteiro 'next' encadeado entre as folhas.`, { left: leftLeaf, right: rightLeaf, promoKey: String(promoKey) }, { nodes: [leftLeaf.id, rightLeaf.id], nextLinks: [leftLeaf.id] });

                if (!leftLeaf.parent) {
                    let newRoot = {
                        id: generateNodeId(),
                        isLeaf: false,
                        keys: [promoKey],
                        children: [leftLeaf, rightLeaf],
                        next: null,
                        prev: null,
                        parent: null
                    };
                    leftLeaf.parent = newRoot;
                    rightLeaf.parent = newRoot;
                    tree = newRoot;
                    curr = newRoot;
                    recordStep(8, `Como a raiz era uma folha, criamos uma nova raiz interna com a chave [${promoKey}]. Altura da árvore aumentou em 1.`, { curr: newRoot }, { nodes: [newRoot.id, leftLeaf.id, rightLeaf.id] });
                    break;
                } else {
                    let parent = leftLeaf.parent;
                    let insertIdx = 0;
                    while (insertIdx < parent.keys.length && promoKey > parent.keys[insertIdx]) {
                        insertIdx++;
                    }
                    parent.keys.splice(insertIdx, 0, promoKey);
                    parent.children.splice(insertIdx + 1, 0, rightLeaf);
                    rightLeaf.parent = parent;

                    curr = parent;
                    recordStep(11, `Chave promotora ${promoKey} inserida no nó pai com novo ponteiro para a folha direita.`, { curr: parent }, { nodes: [parent.id, leftLeaf.id, rightLeaf.id] });
                }
            } else {
                let midIdx = Math.floor(curr.keys.length / 2);
                let promoKey = curr.keys[midIdx];

                let leftKeys = curr.keys.slice(0, midIdx);
                let rightKeys = curr.keys.slice(midIdx + 1);

                let leftChildren = curr.children.slice(0, midIdx + 1);
                let rightChildren = curr.children.slice(midIdx + 1);

                let leftInternal = curr;
                leftInternal.keys = leftKeys;
                leftInternal.children = leftChildren;

                let rightInternal = {
                    id: generateNodeId(),
                    isLeaf: false,
                    keys: rightKeys,
                    children: rightChildren,
                    next: null,
                    prev: null,
                    parent: leftInternal.parent
                };
                rightChildren.forEach(c => { c.parent = rightInternal; });

                recordStep(7, `Nó interno dividido! A chave mediana ${promoKey} é MOVIDA (não copiada) para o nível pai.`, { left: leftInternal, right: rightInternal, promoKey: String(promoKey) }, { nodes: [leftInternal.id, rightInternal.id] });

                if (!leftInternal.parent) {
                    let newRoot = {
                        id: generateNodeId(),
                        isLeaf: false,
                        keys: [promoKey],
                        children: [leftInternal, rightInternal],
                        next: null,
                        prev: null,
                        parent: null
                    };
                    leftInternal.parent = newRoot;
                    rightInternal.parent = newRoot;
                    tree = newRoot;
                    curr = newRoot;
                    recordStep(8, `Criada nova raiz para os nós internos com a chave [${promoKey}]. Altura da árvore aumentou em 1.`, { curr: newRoot }, { nodes: [newRoot.id, leftInternal.id, rightInternal.id] });
                    break;
                } else {
                    let parent = leftInternal.parent;
                    let insertIdx = 0;
                    while (insertIdx < parent.keys.length && promoKey > parent.keys[insertIdx]) {
                        insertIdx++;
                    }
                    parent.keys.splice(insertIdx, 0, promoKey);
                    parent.children.splice(insertIdx + 1, 0, rightInternal);
                    rightInternal.parent = parent;

                    curr = parent;
                    recordStep(11, `Chave promotora ${promoKey} inserida no nó pai interno.`, { curr: parent }, { nodes: [parent.id, leftInternal.id, rightInternal.id] });
                }
            }
        }

        recordStep(12, `Inserção da chave ${val} concluída com sucesso! Árvore B+ perfeitamente balanceada.`, { curr: null }, {});

        BPlusTreeSimulator.cleanParents(tree);
        return { steps, finalTree: tree };
    },

    getDeletionSteps: function(root, val, order = 3) {
        val = parseInt(val);
        order = parseInt(order) || 3;
        let steps = [];

        let tree = BPlusTreeSimulator.copyTree(root);

        function recordStep(lineIndex, explanation, vars, highlights) {
            let displayTree = BPlusTreeSimulator.copyTree(tree);
            if (displayTree) {
                function applyHighlights(n) {
                    if (!n) return;
                    if (highlights.nodes && highlights.nodes.includes(n.id)) n.highlighted = true;
                    if (vars.curr && vars.curr.id === n.id) n.isActive = true;
                    if (highlights.nextLinks && highlights.nextLinks.includes(n.id)) n.highlightedNext = true;
                    if (n.children) n.children.forEach(applyHighlights);
                }
                applyHighlights(displayTree);
            }
            let layout = BPlusTreeSimulator.getLayout(displayTree, 400, 80);
            steps.push({
                pseudocodeLine: lineIndex,
                explanation: explanation,
                variables: {
                    chave: String(val),
                    ordem: String(order),
                    ...vars
                },
                callStack: [`bplus_delete(root, ${val}, ${order})`],
                layout: layout
            });
        }

        if (!tree) {
            recordStep(0, `Árvore B+ vazia. Nenhuma chave para remover.`, {}, {});
            return { steps, finalTree: null };
        }

        recordStep(0, `Iniciando remoção da chave ${val} na Árvore B+ de ordem ${order}.`, { curr: tree }, {});

        let curr = tree;
        while (!curr.isLeaf) {
            recordStep(1, `Descendo na árvore para localizar o nó folha contendo a chave ${val}.`, { curr }, { nodes: [curr.id] });
            let idx = 0;
            while (idx < curr.keys.length && val >= curr.keys[idx]) {
                idx++;
            }
            curr = curr.children[idx];
        }

        let keyIdx = curr.keys.indexOf(val);
        if (keyIdx === -1) {
            recordStep(1, `Chave ${val} não encontrada no nó folha. Remoção cancelada.`, { curr }, { nodes: [curr.id] });
            BPlusTreeSimulator.cleanParents(tree);
            return { steps, finalTree: tree };
        }

        curr.keys.splice(keyIdx, 1);
        recordStep(2, `Chave ${val} removida do nó folha. Chaves restantes na folha: [${curr.keys.join(', ')}].`, { curr }, { nodes: [curr.id] });

        function updateAncestors(node, oldK, newK) {
            if (!node) return;
            for (let i = 0; i < node.keys.length; i++) {
                if (node.keys[i] === oldK) {
                    node.keys[i] = newK;
                }
            }
            if (node.children) {
                node.children.forEach(c => updateAncestors(c, oldK, newK));
            }
        }

        if (keyIdx === 0 && curr.keys.length > 0) {
            let newMinKey = curr.keys[0];
            updateAncestors(tree, val, newMinKey);
            recordStep(3, `Como a chave removida ${val} era o menor elemento da folha, atualizamos os separadores nos nós ancestrais para ${newMinKey}.`, { curr }, { nodes: [curr.id] });
        }

        let minLeafKeys = Math.floor(order / 2);
        let minInternalKeys = Math.ceil(order / 2) - 1;

        let node = curr;
        while (node) {
            if (node === tree) {
                if (node.isLeaf) {
                    if (node.keys.length === 0) {
                        tree = null;
                        recordStep(5, `A raiz (folha) ficou vazia. A Árvore B+ agora está totalmente vazia.`, {}, {});
                    } else {
                        recordStep(5, `A raiz (folha) possui ${node.keys.length} chave(s). Remoção concluída.`, { curr: node }, { nodes: [node.id] });
                    }
                    break;
                } else {
                    if (node.keys.length === 0) {
                        tree = node.children[0];
                        tree.parent = null;
                        recordStep(5, `A raiz interna ficou sem chaves. O único filho passa a ser a nova raiz! A altura da árvore diminuiu em 1.`, { curr: tree }, { nodes: [tree.id] });
                    } else {
                        recordStep(5, `A raiz interna possui ${node.keys.length} chave(s). Remoção concluída.`, { curr: node }, { nodes: [node.id] });
                    }
                    break;
                }
            }

            let minReq = node.isLeaf ? minLeafKeys : minInternalKeys;
            if (node.keys.length >= minReq) {
                recordStep(4, `Nó possui ${node.keys.length} chaves (mínimo exigido: ${minReq}). Nenhum rebalanceamento necessário neste nível!`, { curr: node }, { nodes: [node.id] });
                break;
            }

            recordStep(4, `Underflow detectado no nó! Chaves atuais: ${node.keys.length} < mínimo exigido (${minReq}). Iniciando rebalanceamento...`, { curr: node }, { nodes: [node.id] });

            let parent = node.parent;
            let childIdx = parent.children.indexOf(node);

            let leftSibling = childIdx > 0 ? parent.children[childIdx - 1] : null;
            let rightSibling = childIdx < parent.children.length - 1 ? parent.children[childIdx + 1] : null;

            if (node.isLeaf) {
                if (leftSibling && leftSibling.keys.length > minLeafKeys) {
                    let borrowed = leftSibling.keys.pop();
                    node.keys.unshift(borrowed);
                    parent.keys[childIdx - 1] = node.keys[0];
                    recordStep(7, `Empréstimo do irmão esquerdo! A folha emprestou a chave ${borrowed}. Separador no pai atualizado para ${node.keys[0]}.`, { curr: node, leftSibling }, { nodes: [node.id, leftSibling.id, parent.id] });
                    break;
                } else if (rightSibling && rightSibling.keys.length > minLeafKeys) {
                    let borrowed = rightSibling.keys.shift();
                    node.keys.push(borrowed);
                    parent.keys[childIdx] = rightSibling.keys[0];
                    recordStep(8, `Empréstimo do irmão direito! A folha emprestou a chave ${borrowed}. Separador no pai atualizado para ${rightSibling.keys[0]}.`, { curr: node, rightSibling }, { nodes: [node.id, rightSibling.id, parent.id] });
                    break;
                } else if (leftSibling) {
                    leftSibling.keys.push(...node.keys);
                    leftSibling.next = node.next;
                    if (node.next) node.next.prev = leftSibling;

                    parent.keys.splice(childIdx - 1, 1);
                    parent.children.splice(childIdx, 1);

                    recordStep(9, `Mesclando folha com irmão esquerdo. Chaves unidas: [${leftSibling.keys.join(', ')}]. Ponteiro 'next' reencadeado. Removendo separador do nó pai.`, { curr: leftSibling }, { nodes: [leftSibling.id, parent.id], nextLinks: [leftSibling.id] });
                    node = parent;
                } else if (rightSibling) {
                    node.keys.push(...rightSibling.keys);
                    node.next = rightSibling.next;
                    if (rightSibling.next) rightSibling.next.prev = node;

                    parent.keys.splice(childIdx, 1);
                    parent.children.splice(childIdx + 1, 1);

                    recordStep(9, `Mesclando folha com irmão direito. Chaves unidas: [${node.keys.join(', ')}]. Ponteiro 'next' reencadeado. Removendo separador do nó pai.`, { curr: node }, { nodes: [node.id, parent.id], nextLinks: [node.id] });
                    node = parent;
                }
            } else {
                if (leftSibling && leftSibling.keys.length > minInternalKeys) {
                    let parentSep = parent.keys[childIdx - 1];
                    let siblingKey = leftSibling.keys.pop();
                    let siblingChild = leftSibling.children.pop();
                    siblingChild.parent = node;

                    node.keys.unshift(parentSep);
                    node.children.unshift(siblingChild);
                    parent.keys[childIdx - 1] = siblingKey;

                    recordStep(7, `Nó interno realizou rotação com irmão esquerdo. Separador do pai desceu para o nó e a chave ${siblingKey} subiu para o pai.`, { curr: node, leftSibling }, { nodes: [node.id, leftSibling.id, parent.id] });
                    break;
                } else if (rightSibling && rightSibling.keys.length > minInternalKeys) {
                    let parentSep = parent.keys[childIdx];
                    let siblingKey = rightSibling.keys.shift();
                    let siblingChild = rightSibling.children.shift();
                    siblingChild.parent = node;

                    node.keys.push(parentSep);
                    node.children.push(siblingChild);
                    parent.keys[childIdx] = siblingKey;

                    recordStep(8, `Nó interno realizou rotação com irmão direito. Separador do pai desceu para o nó e a chave ${siblingKey} subiu para o pai.`, { curr: node, rightSibling }, { nodes: [node.id, rightSibling.id, parent.id] });
                    break;
                } else if (leftSibling) {
                    let parentSep = parent.keys.splice(childIdx - 1, 1)[0];
                    parent.children.splice(childIdx, 1);

                    leftSibling.keys.push(parentSep, ...node.keys);
                    node.children.forEach(c => { c.parent = leftSibling; });
                    leftSibling.children.push(...node.children);

                    recordStep(9, `Mesclando nó interno com irmão esquerdo trazendo separador do pai.`, { curr: leftSibling }, { nodes: [leftSibling.id, parent.id] });
                    node = parent;
                } else if (rightSibling) {
                    let parentSep = parent.keys.splice(childIdx, 1)[0];
                    parent.children.splice(childIdx + 1, 1);

                    node.keys.push(parentSep, ...rightSibling.keys);
                    rightSibling.children.forEach(c => { c.parent = node; });
                    node.children.push(...rightSibling.children);

                    recordStep(9, `Mesclando nó interno com irmão direito trazendo separador do pai.`, { curr: node }, { nodes: [node.id, parent.id] });
                    node = parent;
                }
            }
        }

        recordStep(10, `Operação de remoção da chave ${val} finalizada com sucesso!`, { curr: tree }, {});

        BPlusTreeSimulator.cleanParents(tree);
        return { steps, finalTree: tree };
    },

    getUpdateSteps: function(root, oldVal, newVal, order = 3) {
        oldVal = parseInt(oldVal);
        newVal = parseInt(newVal);
        order = parseInt(order) || 3;
        let steps = [];

        if (isNaN(oldVal) || isNaN(newVal)) {
            return { steps: [] };
        }

        function recordStep(lineIndex, explanation, vars, currentTree) {
            let displayTree = BPlusTreeSimulator.copyTree(currentTree);
            let layout = BPlusTreeSimulator.getLayout(displayTree, 400, 80);
            steps.push({
                pseudocodeLine: lineIndex,
                explanation: explanation,
                variables: {
                    chaveAntiga: String(oldVal),
                    novaChave: String(newVal),
                    ordem: String(order),
                    ...vars
                },
                callStack: [`bplus_update(root, ${oldVal}, ${newVal}, ${order})`],
                layout: layout
            });
        }

        if (!root) {
            recordStep(0, `Árvore B+ vazia. Impossível atualizar a chave ${oldVal}.`, {}, null);
            return { steps, finalTree: null };
        }

        recordStep(0, `Iniciando atualização da chave ${oldVal} para ${newVal} na Árvore B+.`, { status: "Iniciando" }, root);

        let searchRes = BPlusTreeSimulator.getSearchSteps(root, oldVal, order);
        searchRes.steps.forEach(s => {
            steps.push({
                ...s,
                callStack: [`bplus_update: busca(${oldVal})`]
            });
        });

        let curr = root;
        while (curr && !curr.isLeaf) {
            let idx = 0;
            while (idx < curr.keys.length && oldVal >= curr.keys[idx]) idx++;
            curr = curr.children[idx];
        }

        if (!curr || !curr.keys.includes(oldVal)) {
            recordStep(1, `A chave antiga ${oldVal} não existe na Árvore B+. Operação de atualização cancelada.`, { status: "Erro: chave não existe" }, root);
            return { steps, finalTree: root };
        }

        if (oldVal === newVal) {
            recordStep(2, `A nova chave é exatamente igual à chave atual (${newVal}). Nenhuma alteração foi necessária.`, { status: "Sem alteração" }, root);
            return { steps, finalTree: root };
        }

        recordStep(3, `Chave ${oldVal} encontrada na folha! Para garantir as propriedades de ordenação e balanceamento da Árvore B+, executamos a remoção de ${oldVal} seguida da inserção de ${newVal}.`, { status: "Executando remoção" }, root);

        let delRes = BPlusTreeSimulator.getDeletionSteps(root, oldVal, order);
        delRes.steps.forEach(s => {
            steps.push({
                ...s,
                callStack: [`bplus_update: remover(${oldVal})`]
            });
        });

        let intermediateTree = delRes.finalTree;

        recordStep(4, `Remoção de ${oldVal} concluída. Agora inserindo a nova chave ${newVal} na Árvore B+...`, { status: "Executando inserção" }, intermediateTree);

        let insRes = BPlusTreeSimulator.getInsertionSteps(intermediateTree, newVal, order);
        insRes.steps.forEach(s => {
            steps.push({
                ...s,
                callStack: [`bplus_update: inserir(${newVal})`]
            });
        });

        let finalTree = insRes.finalTree;

        recordStep(4, `Atualização da chave ${oldVal} para ${newVal} concluída com sucesso! Árvore B+ balanceada e íntegra.`, { status: "Concluído com sucesso" }, finalTree);

        return { steps, finalTree };
    }
};

window.BPlusTreeSimulator = BPlusTreeSimulator;
