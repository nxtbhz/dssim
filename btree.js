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

    getInsertionSteps: function(root, val, order) {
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
            recordStep(3, `Node excedeu a ordem (tem ${order} chaves). Precisamos fazer o Split (divisão).`, { curr }, { nodes: [curr.id] });
            
            let midIndex = Math.floor(order / 2);
            let midVal = curr.keys[midIndex];
            
            let leftNode = { id: curr.id, keys: curr.keys.slice(0, midIndex), isLeaf: curr.isLeaf, children: [], parent: curr.parent };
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

    getSearchSteps: function(root, val, order) {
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

module.exports = { BTreeSimulator };
