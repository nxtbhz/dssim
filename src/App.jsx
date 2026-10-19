import React, { useEffect } from 'react';
import './styles.css';

export default function App() {
  useEffect(() => {
    // This script will dynamically load the legacy scripts after React mounts
    const loadScript = (src) => {
      return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = src;
        script.onload = resolve;
        script.onerror = reject;
        document.body.appendChild(script);
      });
    };

    const loadedSrcs = [];

    const loadAll = async () => {
      const base = import.meta.env.BASE_URL;
      const scripts = [
        base + 'ds-simulators.js',
        base + 'custom-ds.js',
        base + 'app.js',
      ];
      for (const src of scripts) {
        await loadScript(src);
        loadedSrcs.push(src);
      }

      // Initialize Lucide icons
      if (window.lucide) {
        window.lucide.createIcons();
      }
    };

    loadAll();

    return () => {
      // Cleanup: remove script tags that were added by this effect
      loadedSrcs.forEach((src) => {
        document.querySelectorAll(`script[src="${src}"]`).forEach((s) => s.remove());
      });
    };
  }, []);

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <div className="logo-area">
          <i data-lucide="cpu" className="neon-icon-blue"></i>
          <h1>Structure<span>Vision</span></h1>
          <span className="badge">V2.0 Debugger</span>
        </div>
        <div className="global-controls">
          <div className="control-group">
            <label htmlFor="ds-selector"><i data-lucide="layers" className="icon-sm"></i> Data Structure</label>
            <select id="ds-selector" className="select-cyber">
              <option value="bst">Binary Search Tree (BST)</option>
              <option value="avl">AVL Tree (Balanced)</option>
              <option value="rb">Red-Black Tree</option>
              <option value="tree23">2-3 Tree</option>
              <option value="tree234">2-3-4 Tree</option>
              <option value="bplus">B+ Tree (Árvore B+)</option>
              <option value="htbl">Hash Table (Chaining)</option>
              <option value="trie">Trie</option>
              <option value="patricia">Patricia Trie</option>
              <option value="ll">Singly Linked List</option>
              <option value="dll">Doubly Linked List</option>
              <option value="lista">List / Array</option>
              <option value="custom">Data Structure Doidona (Custom)</option>
            </select>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="app-workspace">
        {/* Left Control Panel */}
        <section className="panel control-panel">
          <div className="panel-header">
            <i data-lucide="terminal"></i>
            <h2>Operations</h2>
          </div>
          <div className="panel-body">
            {/* Standard DS Operations */}
            <div id="standard-ops" className="ops-section">
              {/* B+ Tree Order Selector */}
              <div id="bplus-order-group" className="input-group hidden">
                <label htmlFor="bplus-order-select"><i data-lucide="git-branch" className="icon-sm"></i> B+ Tree Order (M)</label>
                <select id="bplus-order-select" className="select-cyber">
                  <option value="3">Ordem 3 (2-3 B+ Tree - Máx 2 chaves)</option>
                  <option value="4">Ordem 4 (2-3-4 B+ Tree - Máx 3 chaves)</option>
                  <option value="5">Ordem 5 (Máx 4 chaves)</option>
                </select>
              </div>

              <div className="input-group">
                <label htmlFor="insert-val">Insert Value</label>
                <div className="input-with-btn">
                  <input type="text" id="insert-val" placeholder="Ex: 42 or 'name'" className="input-cyber" />
                  <button id="btn-insert" className="btn-cyber btn-primary">
                    <i data-lucide="plus"></i> Insert
                  </button>
                </div>
              </div>

              <div className="input-group search-group">
                <label htmlFor="search-val">Search Value</label>
                <div className="input-with-btn">
                  <input type="text" id="search-val" placeholder="Ex: 42" className="input-cyber" />
                  <button id="btn-search" className="btn-cyber btn-secondary">
                    <i data-lucide="search"></i> Search
                  </button>
                </div>
              </div>

              <div className="input-group delete-group">
                <label htmlFor="delete-val">Delete Value</label>
                <div className="input-with-btn">
                  <input type="text" id="delete-val" placeholder="Ex: 42" className="input-cyber" />
                  <button id="btn-delete" className="btn-cyber btn-danger">
                    <i data-lucide="trash-2"></i> Delete
                  </button>
                </div>
              </div>

              <div className="input-group update-group">
                <label>Update Value</label>
                <div className="update-inputs-row">
                  <input type="text" id="update-old-val" placeholder="De (42)" className="input-cyber" />
                  <span className="update-arrow">→</span>
                  <input type="text" id="update-new-val" placeholder="Para (50)" className="input-cyber" />
                </div>
                <button id="btn-update" className="btn-cyber btn-accent mt-1">
                  <i data-lucide="refresh-cw"></i> Update
                </button>
              </div>

              <div className="divider"></div>
              <button id="btn-clear-ds" className="btn-cyber btn-danger w-full">
                <i data-lucide="trash-2"></i> Limpar Data Structure
              </button>
            </div>

            {/* Custom DS Control Panel */}
            <div id="custom-ops" className="ops-section hidden">
              <div className="panel-subtitle">Custom Creator Panel</div>
              
              <div className="input-group">
                <label htmlFor="node-name">Node Name</label>
                <input type="text" id="node-name" placeholder="Ex: NodeA" className="input-cyber" />
              </div>
              <div className="input-group">
                <label htmlFor="node-value">Node Value</label>
                <input type="text" id="node-value" placeholder="Ex: 99" className="input-cyber" />
              </div>
              <div className="input-group">
                <label htmlFor="node-pointers">Pointers (comma-separated)</label>
                <input type="text" id="node-pointers" defaultValue="next, prev, child" placeholder="Ex: left, right" className="input-cyber" />
              </div>
              <button id="btn-create-node" className="btn-cyber btn-primary w-full">
                <i data-lucide="plus-circle"></i> Create New Node
              </button>

              <div className="divider"></div>

              <div className="panel-subtitle">Scripting Debugger</div>
              <p className="desc-text">Write commands to simulate step-by-step:</p>
              <textarea id="custom-script" className="textarea-cyber" placeholder="Ex:
A = Node(10)
B = Node(20)
A.next = B
curr = A
curr = curr.next" rows="6"></textarea>
              
              <button id="btn-run-script" className="btn-cyber btn-accent w-full mt-2">
                <i data-lucide="play-circle"></i> Compile & Debug
              </button>
              
              <p className="help-text">
                💡 You can also <strong>drag from a terminal (dot)</strong> of one node to the body of another node on the canvas to link them visually!
              </p>
            </div>
          </div>
        </section>

        {/* Center Visualizer Canvas */}
        <section className="canvas-panel">
          <div className="canvas-header">
            <div className="canvas-title">
              <i data-lucide="eye" className="icon-sm"></i>
              <span>Real-Time Visualization</span>
            </div>
            <div className="canvas-actions">
              <button id="btn-zoom-in" className="btn-icon" title="Zoom In"><i data-lucide="zoom-in"></i></button>
              <button id="btn-zoom-out" className="btn-icon" title="Zoom Out"><i data-lucide="zoom-out"></i></button>
              <button id="btn-zoom-fit" className="btn-icon" title="Fit to Screen"><i data-lucide="maximize"></i></button>
            </div>
          </div>
          <div className="canvas-viewport" id="viewport">
            <svg id="svg-canvas" width="100%" height="100%">
              <defs>
                <marker id="arrow" viewBox="0 0 10 10" refX="22" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#4f46e5" />
                </marker>
                <marker id="arrow-highlight" viewBox="0 0 10 10" refX="22" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#00f0ff" />
                </marker>
                <marker id="arrow-delete" viewBox="0 0 10 10" refX="22" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#ef4444" />
                </marker>
                <marker id="arrow-prev" viewBox="0 0 10 10" refX="22" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#ff007f" />
                </marker>
                <marker id="arrow-leaf" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#1a7f37" />
                </marker>
                <marker id="arrow-leaf-highlight" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#00f0ff" />
                </marker>
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(0, 0, 0, 0.05)" strokeWidth="1"/>
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
              <g id="canvas-container"></g>
            </svg>
            
            <div id="drag-line-indicator" className="hidden"></div>
          </div>
        </section>

        {/* Right Debugger Panel */}
        <section className="panel debug-panel">
          <div className="tabs-header">
            <button className="tab-btn active" data-tab="tab-code">
              <i data-lucide="code-2"></i> Pseudocode
            </button>
            <button className="tab-btn" data-tab="tab-console">
              <i data-lucide="binary"></i> Console & Variables
            </button>
          </div>

          <div className="tabs-content">
            <div id="tab-code" className="tab-pane active">
              <div className="code-wrapper">
                <pre><code id="pseudocode-display" className="language-python">
                </code></pre>
              </div>
            </div>

            <div id="tab-console" className="tab-pane">
              <div className="console-variables">
                <div className="console-sub-header">Call Stack</div>
                <div id="call-stack" className="console-block">
                  <div className="stack-frame empty-stack">Empty stack</div>
                </div>

                <div className="console-sub-header">Tabela de Variables</div>
                <div className="table-wrapper">
                  <table className="vars-table">
                    <thead>
                      <tr>
                        <th>Variável</th>
                        <th>Value</th>
                      </tr>
                    </thead>
                    <tbody id="variables-table-body">
                      <tr className="empty-row">
                        <td colSpan="2">Nenhuma variável ativa</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Bottom Simulation Controller */}
      <footer className="app-footer">
        <div className="playback-controls">
          <button id="btn-step-prev" className="btn-control" title="Passo Anterior">
            <i data-lucide="skip-back"></i>
          </button>
          <button id="btn-play" className="btn-control btn-play-pause" title="Play">
            <i data-lucide="play" id="play-icon"></i>
          </button>
          <button id="btn-step-next" className="btn-control" title="Próximo Passo">
            <i data-lucide="skip-forward"></i>
          </button>
          <button id="btn-restart" className="btn-control" title="Reiniciar Simulação">
            <i data-lucide="rotate-ccw"></i>
          </button>
        </div>

        <div className="speed-slider-group">
          <i data-lucide="gauge" className="icon-sm text-dim"></i>
          <input type="range" id="speed-slider" min="100" max="2500" defaultValue="800" step="100" title="Velocidade da simulação (ms por passo)" />
          <span id="speed-value">800ms</span>
        </div>

        <div className="progress-container">
          <div className="step-counter">Passo: <span id="current-step-index">0</span> / <span id="total-steps-count">0</span></div>
          <div className="progress-bar-track">
            <div id="progress-bar-fill" className="progress-bar-fill" style={{ width: '0%' }}></div>
          </div>
        </div>

        <div className="debugger-explanation">
          <div className="explanation-icon"><i data-lucide="info"></i></div>
          <div id="explanation-text" className="explanation-text">Insira um valor acima to iniciar a simulação passo a passo.</div>
        </div>
      </footer>
    </div>
  );
}
