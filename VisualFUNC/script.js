document.addEventListener('DOMContentLoaded', function() {
    const canvas = document.getElementById('programmingCanvas');
    const canvasWrapper = document.querySelector('.canvas-wrapper');
    let jsPlumbInstance;
    let blockCounter = 1;
    let selectedBlock = null;

    // jsPlumbの初期化
    jsPlumb.ready(function() {
        jsPlumbInstance = jsPlumb.getInstance({
            Connector: ["Bezier", { curviness: 150 }],
            PaintStyle: { stroke: "#456", strokeWidth: 2 },
            Endpoint: ["Dot", { radius: 5 }],
            EndpointStyle: { fill: "#456" },
            Container: "programmingCanvas"
        });

        // ドラッグ&ドロップの初期化
        initializeDragAndDrop();
        
        // リサイザーの初期化
        initializeResizers();
    });

    // ブロックの定義を更新
    const blocks = {
        input: { 
            color: '#4CAF50', 
            name: '入力ブロック', 
            icon: '📥',
            description: 'データを入力するためのブロック'
        },
        output: { 
            color: '#607D8B', 
            name: '出力ブロック', 
            icon: '📤',
            description: '結果を表示するためのブロック'
        },
        calculation: { 
            color: '#FF9800', 
            name: '計算ブロック', 
            icon: '➕',
            description: '数値の計算を行います'
        },
        condition: { 
            color: '#F44336', 
            name: '条件分岐ブロック', 
            icon: '❓',
            description: '条件に応じて処理を分岐します'
        },
        loop: { 
            color: '#9C27B0', 
            name: 'ループ処理ブロック', 
            icon: '🔄',
            description: '繰り返し処理を行います'
        },
        map: { 
            color: '#2196F3', 
            name: 'マップ', 
            icon: '🔄',
            description: '配列の各要素を変換します'
        },
        reduce: { 
            color: '#795548', 
            name: '集計', 
            icon: '📊',
            description: '要素を1つにまとめます'
        }
    };

    // ツールボックスにブロックを追加
    function initializeBlocks() {
        const container = document.getElementById('blockContainer');
        Object.entries(blocks).forEach(([type, data]) => {
            const blockDiv = document.createElement('div');
            blockDiv.className = 'block';
            blockDiv.style.backgroundColor = data.color;
            blockDiv.innerHTML = `
                <div>${data.icon} ${data.name}</div>
                <div style="font-size: 0.8em; margin-top: 5px;">${data.description}</div>
            `;
            blockDiv.draggable = true;
            blockDiv.dataset.type = type;
            
            blockDiv.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData('text/plain', type);
            });
            
            container.appendChild(blockDiv);
        });
    }

    // リサイザーの機能を改善
    function initializeResizers() {
        const toolbox = document.querySelector('.toolbox');
        const workspace = document.querySelector('.workspace');
        const settingsPanel = document.querySelector('.settings-panel');
        const resultPanel = document.querySelector('.result-panel');
        const canvasWrapper = document.querySelector('.canvas-wrapper');

        function initializeVerticalResize(resizer, leftElement, rightElement) {
            let startX, startLeftWidth, startRightWidth;

            resizer.addEventListener('mousedown', (e) => {
                startX = e.clientX;
                startLeftWidth = leftElement.offsetWidth;
                startRightWidth = rightElement.offsetWidth;

                document.addEventListener('mousemove', resize);
                document.addEventListener('mouseup', stopResize);
            });

            function resize(e) {
                const diff = e.clientX - startX;
                const newLeftWidth = Math.max(100, startLeftWidth + diff);
                const newRightWidth = Math.max(100, startRightWidth - diff);
                
                leftElement.style.width = `${newLeftWidth}px`;
                if (rightElement === workspace) {
                    rightElement.style.flex = '1';
                } else {
                    rightElement.style.width = `${newRightWidth}px`;
                }
            }

            function stopResize() {
                document.removeEventListener('mousemove', resize);
                document.removeEventListener('mouseup', stopResize);
            }
        }

        function initializeHorizontalResize(resizer, topElement, bottomElement) {
            let startY, startTopHeight, startBottomHeight;

            resizer.addEventListener('mousedown', (e) => {
                startY = e.clientY;
                startTopHeight = topElement.offsetHeight;
                startBottomHeight = bottomElement.offsetHeight;

                document.addEventListener('mousemove', resize);
                document.addEventListener('mouseup', stopResize);
            });

            function resize(e) {
                const diff = e.clientY - startY;
                const containerHeight = topElement.parentElement.offsetHeight;
                const newTopHeight = Math.max(100, startTopHeight + diff);
                const newBottomHeight = Math.max(50, startBottomHeight - diff);

                if (newTopHeight + newBottomHeight <= containerHeight) {
                    topElement.style.height = `${newTopHeight}px`;
                    bottomElement.style.height = `${newBottomHeight}px`;
                }
            }

            function stopResize() {
                document.removeEventListener('mousemove', resize);
                document.removeEventListener('mouseup', stopResize);
            }
        }

        // 垂直リサイザーの初期化
        initializeVerticalResize(
            document.getElementById('toolbox-resizer'),
            toolbox,
            workspace
        );
        initializeVerticalResize(
            document.getElementById('settings-resizer'),
            workspace,
            settingsPanel
        );

        // 水平リサイザーの初期化
        initializeHorizontalResize(
            document.getElementById('result-resizer'),
            canvasWrapper,
            resultPanel
        );
    }

    // ドラッグ&ドロップの初期化
    function initializeDragAndDrop() {
        const toolboxBlocks = document.querySelectorAll('.toolbox-block');

        toolboxBlocks.forEach(block => {
            block.setAttribute('draggable', true);
            block.addEventListener('dragstart', handleDragStart);
            block.addEventListener('dragend', handleDragEnd);
        });

        canvas.addEventListener('dragover', handleDragOver);
        canvas.addEventListener('drop', handleDrop);

        function handleDragStart(e) {
            const style = window.getComputedStyle(e.target);
            const data = {
                color: style.backgroundColor,
                text: e.target.textContent
            };
            e.dataTransfer.setData('application/json', JSON.stringify(data));
        }

        function handleDragEnd(e) {
            e.target.classList.remove('dragging');
        }

        function handleDragOver(e) {
            e.preventDefault();
        }

        function handleDrop(e) {
            e.preventDefault();
            
            const data = JSON.parse(e.dataTransfer.getData('application/json'));
            const rect = canvas.getBoundingClientRect();
            
            const newBlock = document.createElement('div');
            newBlock.className = 'canvas-block';
            newBlock.style.position = 'absolute';
            newBlock.style.left = (e.clientX - rect.left) + 'px';
            newBlock.style.top = (e.clientY - rect.top) + 'px';
            newBlock.style.backgroundColor = data.color;
            newBlock.textContent = data.text;
            
            canvas.appendChild(newBlock);
        }
    }

    function createBlock(type, x, y) {
        const block = document.createElement('div');
        const id = `${type}_${blockCounter++}`;
        
        block.id = id;
        block.className = 'block';
        block.dataset.type = type;
        block.innerHTML = `
            <div class="block-header">${type}</div>
            <div class="block-content"></div>
            <div class="endpoint input-endpoint" data-type="input"></div>
            <div class="endpoint output-endpoint" data-type="output"></div>
        `;

        block.style.left = `${x}px`;
        block.style.top = `${y}px`;

        canvas.appendChild(block);
        makeBlockDraggable(block);
        initializeBlockEndpoints(block);
        
        // クリックイベントを追加
        block.addEventListener('click', (e) => {
            e.stopPropagation();
            selectBlock(block);
        });
    }

    function selectBlock(block) {
        if (selectedBlock) {
            selectedBlock.classList.remove('selected');
        }
        selectedBlock = block;
        block.classList.add('selected');
        showBlockSettings(block);
    }

    function showBlockSettings(block) {
        const settingsPanel = document.querySelector('.settings-panel');
        settingsPanel.innerHTML = `
            <h3>ブロック設定</h3>
            <div class="settings-content">
                ${getSettingsHTML(block)}
            </div>
        `;

        // 設定フィールドのイベントリスナーを追加
        const inputs = settingsPanel.querySelectorAll('input, select');
        inputs.forEach(input => {
            input.addEventListener('change', () => {
                updateBlockSettings(block, input);
            });
        });
    }

    function getSettingsHTML(block) {
        const type = block.dataset.type;
        let html = '';

        switch (type) {
            case '入力ブロック':
                html = `
                    <div class="settings-field">
                        <label>データの種類</label>
                        <select name="inputType">
                            <option value="数値">数値</option>
                            <option value="テキスト">テキスト</option>
                            <option value="配列">配列</option>
                        </select>
                    </div>
                    <div class="settings-field">
                        <label>入力値</label>
                        <input type="text" name="inputValue" value="${block.dataset.inputValue || ''}">
                    </div>
                `;
                break;
            case '出力ブロック':
                html = `
                    <div class="settings-field">
                        <label>表示形式</label>
                        <select name="outputFormat">
                            <option value="テキスト">テキスト</option>
                            <option value="数値">数値</option>
                            <option value="JSON">JSON</option>
                        </select>
                    </div>
                `;
                break;
            case 'マップブロック':
                html = `
                    <div class="settings-field">
                        <label>変換式</label>
                        <input type="text" name="transform" value="${block.dataset.transform || ''}">
                    </div>
                `;
                break;
            case 'フィルタブロック':
                html = `
                    <div class="settings-field">
                        <label>条件式</label>
                        <input type="text" name="condition" value="${block.dataset.condition || ''}">
                    </div>
                `;
                break;
            // 他のブロックタイプの設定も同様に追加
        }

        return html;
    }

    function updateBlockSettings(block, input) {
        const name = input.name;
        const value = input.value;
        block.dataset[name] = value;
        updateBlockContent(block);
    }

    function updateBlockContent(block) {
        const content = block.querySelector('.block-content');
        const type = block.dataset.type;
        let html = '';

        switch (type) {
            case '入力ブロック':
                html = `
                    <div>タイプ: ${block.dataset.inputType || '-'}</div>
                    <div>値: ${block.dataset.inputValue || '-'}</div>
                `;
                break;
            case '出力ブロック':
                html = `<div>形式: ${block.dataset.outputFormat || '-'}</div>`;
                break;
            case 'マップブロック':
                html = `<div>変換: ${block.dataset.transform || '-'}</div>`;
                break;
            case 'フィルタブロック':
                html = `<div>条件: ${block.dataset.condition || '-'}</div>`;
                break;
            // 他のブロックタイプも同様に追加
        }

        content.innerHTML = html;
    }

    // ブロックをドラッグ可能にする
    function makeBlockDraggable(block) {
        let isDragging = false;
        let startX;
        let startY;
        let originalX;
        let originalY;

        block.addEventListener('mousedown', startDragging);
        document.addEventListener('mousemove', drag);
        document.addEventListener('mouseup', stopDragging);

        function startDragging(e) {
            if (e.target === block || block.contains(e.target)) {
                isDragging = true;
                startX = e.clientX;
                startY = e.clientY;
                originalX = block.offsetLeft;
                originalY = block.offsetTop;
                block.classList.add('dragging');
            }
        }

        function drag(e) {
            if (!isDragging) return;
            e.preventDefault();

            const dx = e.clientX - startX;
            const dy = e.clientY - startY;

            block.style.left = `${originalX + dx}px`;
            block.style.top = `${originalY + dy}px`;

            jsPlumbInstance.revalidate(block.id);
        }

        function stopDragging() {
            if (isDragging) {
                isDragging = false;
                block.classList.remove('dragging');
            }
        }
    }

    // ブロックのエンドポイントを初期化
    function initializeBlockEndpoints(block) {
        const input = block.querySelector('.input-endpoint');
        const output = block.querySelector('.output-endpoint');

        if (input) {
            jsPlumbInstance.makeTarget(input, {
                anchor: "Top",
                maxConnections: -1,
                dropOptions: { hoverClass: "dragHover" }
            });
        }

        if (output) {
            jsPlumbInstance.makeSource(output, {
                anchor: "Bottom",
                maxConnections: -1
            });
        }
    }

    // キャンバスのクリックイベント
    canvas.addEventListener('click', () => {
        if (selectedBlock) {
            selectedBlock.classList.remove('selected');
            selectedBlock = null;
        }
    });

    // ズームコントロールの設定
    document.getElementById('zoomIn').addEventListener('click', () => {
        if (currentZoom < maxZoom) {
            currentZoom = Math.min(maxZoom, currentZoom + zoomStep);
            updateZoom();
        }
    });

    document.getElementById('zoomOut').addEventListener('click', () => {
        if (currentZoom > minZoom) {
            currentZoom = Math.max(minZoom, currentZoom - zoomStep);
            updateZoom();
        }
    });

    // ズームレベルの更新
    function updateZoom() {
        canvas.style.transform = `scale(${currentZoom})`;
        document.getElementById('zoomLevel').textContent = `${Math.round(currentZoom * 100)}%`;
        jsPlumbInstance.setZoom(currentZoom);
    }

    // 実行ボタンのイベントリスナー
    document.getElementById('runProgram').addEventListener('click', () => {
        executeProgram();
    });

    // クリアボタンのイベントリスナー
    document.getElementById('clearCanvas').addEventListener('click', () => {
        jsPlumbInstance.reset();
        canvas.innerHTML = '';
        document.getElementById('resultContent').innerHTML = '';
        document.getElementById('settingsPanel').innerHTML = '<h3>ブロック設定</h3>';
    });

    // 保存ボタンのイベントリスナー
    document.getElementById('saveProgram').addEventListener('click', () => {
        saveProgram();
    });

    // 読み込みボタンのイベントリスナー
    document.getElementById('loadProgram').addEventListener('click', () => {
        document.getElementById('loadFile').click();
    });

    document.getElementById('loadFile').addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            loadProgram(e.target.files[0]);
        }
    });

    // キャンバスの設定
    canvas.addEventListener('dragover', handleDragOver);
    canvas.addEventListener('drop', handleDrop);

    function handleDragOver(e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
    }

    function handleDrop(e) {
        e.preventDefault();
        const type = e.dataTransfer.getData('text/plain');
        const rect = canvas.getBoundingClientRect();
        const x = (e.clientX - rect.left) / currentZoom;
        const y = (e.clientY - rect.top) / currentZoom;

        createBlock(type, x, y);
    }

    // ドラッグ可能なブロックの設定
    const blocks = document.querySelectorAll('.block');
    blocks.forEach(block => {
        block.addEventListener('dragstart', handleDragStart);
        block.addEventListener('dragend', handleDragEnd);
    });

    function handleDragStart(e) {
        e.dataTransfer.setData('text/plain', e.target.dataset.type);
        e.target.classList.add('dragging');
    }

    function handleDragEnd(e) {
        e.target.classList.remove('dragging');
    }

    // キャンバスの空白部分をクリックした時の処理
    canvas.addEventListener('click', (e) => {
        if (e.target === canvas) {
            if (selectedElement) {
                selectedElement.classList.remove('selected');
                selectedElement = null;
            }
            // 設定パネルをクリア
            document.getElementById('settingsPanel').innerHTML = '<h3>ブロック設定</h3>';
        }
    });

    // Delete/Backspaceキーでブロック削除
    document.addEventListener('keydown', (e) => {
        if ((e.key === 'Delete' || e.key === 'Backspace') && selectedElement) {
            e.preventDefault();
            jsPlumbInstance.remove(selectedElement);
            selectedElement = null;
            // 設定パネルをクリア
            document.getElementById('settingsPanel').innerHTML = '<h3>ブロック設定</h3>';
        }
    });

    // プログラムの実行
    function executeProgram() {
        const blocks = Array.from(canvas.getElementsByClassName('block'));
        const connections = jsPlumbInstance.getConnections();
        const resultContent = document.getElementById('resultContent');
        
        // ブロックの接続関係を解析
        const blockGraph = {};
        blocks.forEach(block => {
            blockGraph[block.id] = {
                type: block.dataset.type,
                settings: {...block.dataset},
                next: [],
                prev: []
            };
        });

        connections.forEach(conn => {
            const sourceBlock = conn.source.parentElement;
            const targetBlock = conn.target.parentElement;
            blockGraph[sourceBlock.id].next.push(targetBlock.id);
            blockGraph[targetBlock.id].prev.push(sourceBlock.id);
        });

        try {
            // 入力ブロックを探す
            const inputBlocks = blocks.filter(block => block.dataset.type === '入力ブロック');
            if (inputBlocks.length === 0) {
                throw new Error('入力ブロックが見つかりません。');
            }

            // 実行結果を格納
            const results = {};

            // 入力ブロックから開始して、接続順に実行
            function processBlock(blockId, processed = new Set()) {
                if (processed.has(blockId)) return;
                processed.add(blockId);

                const block = document.getElementById(blockId);
                const blockData = blockGraph[blockId];
                const type = block.dataset.type;

                // 前のブロックの結果が必要な場合は、先に処理
                blockData.prev.forEach(prevId => {
                    if (!results[prevId]) {
                        processBlock(prevId, processed);
                    }
                });

                switch (type) {
                    case '入力ブロック':
                        results[blockId] = parseInput(block.dataset.inputValue, block.dataset.inputType);
                        break;
                    case 'マップブロック':
                        results[blockId] = executeMap(blockData, results);
                        break;
                    case 'フィルタブロック':
                        results[blockId] = executeFilter(blockData, results);
                        break;
                    case '出力ブロック':
                        const outputValue = blockData.prev.map(prevId => results[prevId]);
                        results[blockId] = formatOutput(outputValue[0], block.dataset.outputFormat);
                        break;
                }

                // 次のブロックを処理
                blockData.next.forEach(nextId => {
                    processBlock(nextId, processed);
                });
            }

            // すべての入力ブロックから処理を開始
            inputBlocks.forEach(block => {
                processBlock(block.id);
            });

            // 出力ブロックの結果を表示
            const outputBlocks = blocks.filter(block => block.dataset.type === '出力ブロック');
            if (outputBlocks.length === 0) {
                throw new Error('出力ブロックが見つかりません。');
            }

            resultContent.innerHTML = outputBlocks.map(block => {
                return `<div><pre>${results[block.id]}</pre></div>`;
            }).join('\n');

            // デバッグ用：すべての中間結果を表示
            console.log('実行結果:', results);

        } catch (error) {
            resultContent.innerHTML = `<div class="error">${error.message}</div>`;
            console.error('実行エラー:', error);
        }
    }

    // 入力値のパース
    function parseInput(value, type) {
        switch (type) {
            case '数値':
                return Number(value);
            case '配列':
                try {
                    return JSON.parse(value);
                } catch {
                    return value.split(',').map(item => item.trim());
                }
            default:
                return value;
        }
    }

    // マップ関数の実行
    function executeMap(blockData, results) {
        const input = blockData.prev.map(prevId => results[prevId])[0];
        if (!Array.isArray(input)) {
            throw new Error('マップ関数の入力は配列である必要があります。');
        }

        switch (blockData.settings.operation) {
            case '2倍':
                return input.map(x => x * 2);
            case '半分':
                return input.map(x => x / 2);
            case '文字数を数える':
                return input.map(x => String(x).length);
            case '大文字に変換':
                return input.map(x => String(x).toUpperCase());
            default:
                return input;
        }
    }

    // フィルター関数の実行
    function executeFilter(blockData, results) {
        const input = blockData.prev.map(prevId => results[prevId])[0];
        if (!Array.isArray(input)) {
            throw new Error('フィルター関数の入力は配列である必要があります。');
        }

        switch (blockData.settings.condition) {
            case '偶数':
                return input.filter(x => x % 2 === 0);
            case '奇数':
                return input.filter(x => x % 2 !== 0);
            case '0より大きい':
                return input.filter(x => x > 0);
            case '0より小さい':
                return input.filter(x => x < 0);
            default:
                return input;
        }
    }

    // 出力のフォーマット
    function formatOutput(value, format) {
        switch (format) {
            case 'JSON':
                return JSON.stringify(value, null, 2);
            case '数値':
                return Number(value);
            default:
                return String(value);
        }
    }

    // プログラムの保存
    function saveProgram() {
        const blocks = Array.from(canvas.getElementsByClassName('block'));
        const connections = jsPlumbInstance.getConnections();
        
        const programData = {
            blocks: blocks.map(block => ({
                id: block.id,
                type: block.dataset.type,
                position: {
                    left: block.style.left,
                    top: block.style.top
                },
                settings: {...block.dataset}
            })),
            connections: connections.map(conn => ({
                sourceId: conn.source.parentElement.id,
                targetId: conn.target.parentElement.id
            }))
        };

        const blob = new Blob([JSON.stringify(programData)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = 'visual-program.json';
        a.click();
        
        URL.revokeObjectURL(url);
    }

    // プログラムの読み込み
    function loadProgram(file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            try {
                const programData = JSON.parse(e.target.result);
                
                // キャンバスをクリア
                jsPlumbInstance.reset();
                canvas.innerHTML = '';
                
                // ブロックを再作成
                programData.blocks.forEach(blockData => {
                    const block = createBlock(blockData.type, 
                        parseInt(blockData.position.left), 
                        parseInt(blockData.position.top));
                    block.id = blockData.id;
                    
                    // データセット属性を復元
                    Object.entries(blockData.settings).forEach(([key, value]) => {
                        block.dataset[key] = value;
                    });
                    
                    updateBlockContent(block);
                });
                
                // 接続を再作成
                programData.connections.forEach(conn => {
                    const sourceBlock = document.getElementById(conn.sourceId);
                    const targetBlock = document.getElementById(conn.targetId);
                    const sourcePoint = sourceBlock.querySelector('.output-endpoint');
                    const targetPoint = targetBlock.querySelector('.input-endpoint');
                    
                    jsPlumbInstance.connect({
                        source: sourcePoint,
                        target: targetPoint
                    });
                });
                
            } catch (error) {
                alert('プログラムの読み込みに失敗しました：' + error.message);
            }
        };
        reader.readAsText(file);
    }

    // 選択機能の変数
    let isSelecting = false;
    let selectionStart = { x: 0, y: 0 };
    let selectionBox = null;
    let selectedBlocks = new Set();

    // 選択ボックスの作成
    function createSelectionBox(e) {
        if (selectionBox) {
            selectionBox.remove();
        }
        selectionBox = document.createElement('div');
        selectionBox.className = 'selection-box';
        canvas.appendChild(selectionBox);
        
        const rect = canvas.getBoundingClientRect();
        const scrollX = canvasWrapper.scrollLeft;
        const scrollY = canvasWrapper.scrollTop;
        
        selectionStart = {
            x: (e.clientX - rect.left + scrollX) / currentZoom,
            y: (e.clientY - rect.top + scrollY) / currentZoom
        };
        
        updateSelectionBox(e);
    }

    // 選択ボックスの更新
    function updateSelectionBox(e) {
        if (!selectionBox) return;
        
        const rect = canvas.getBoundingClientRect();
        const scrollX = canvasWrapper.scrollLeft;
        const scrollY = canvasWrapper.scrollTop;
        
        const currentX = (e.clientX - rect.left + scrollX) / currentZoom;
        const currentY = (e.clientY - rect.top + scrollY) / currentZoom;
        
        const left = Math.min(selectionStart.x, currentX);
        const top = Math.min(selectionStart.y, currentY);
        const width = Math.abs(currentX - selectionStart.x);
        const height = Math.abs(currentY - selectionStart.y);
        
        selectionBox.style.left = left + 'px';
        selectionBox.style.top = top + 'px';
        selectionBox.style.width = width + 'px';
        selectionBox.style.height = height + 'px';
        
        // ブロックの選択状態を更新
        updateSelectedBlocks(left, top, width, height);
    }

    // 選択されたブロックの更新
    function updateSelectedBlocks(left, top, width, height) {
        const blocks = Array.from(canvas.getElementsByClassName('block'));
        blocks.forEach(block => {
            const rect = block.getBoundingClientRect();
            const blockLeft = parseInt(block.style.left);
            const blockTop = parseInt(block.style.top);
            const blockWidth = block.offsetWidth;
            const blockHeight = block.offsetHeight;
            
            if (blockLeft + blockWidth >= left && 
                blockLeft <= left + width && 
                blockTop + blockHeight >= top && 
                blockTop <= top + height) {
                block.classList.add('selected');
                selectedBlocks.add(block);
            } else if (!e.shiftKey) {
                block.classList.remove('selected');
                selectedBlocks.delete(block);
            }
        });
    }

    // キャンバスのマウスイベント
    canvas.addEventListener('mousedown', (e) => {
        if (e.target === canvas) {
            if (e.button === 0) { // 左クリック
                if (!e.shiftKey) {
                    // 既存の選択をクリア
                    selectedBlocks.forEach(block => block.classList.remove('selected'));
                    selectedBlocks.clear();
                }
                isSelecting = true;
                createSelectionBox(e);
            }
        }
    });

    document.addEventListener('mousemove', (e) => {
        if (isSelecting) {
            updateSelectionBox(e);
        }
    });

    document.addEventListener('mouseup', (e) => {
        if (isSelecting) {
            isSelecting = false;
            if (selectionBox) {
                selectionBox.remove();
                selectionBox = null;
            }
        }
    });

    // 選択したブロックの削除
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Delete' && selectedBlocks.size > 0) {
            selectedBlocks.forEach(block => {
                jsPlumbInstance.remove(block);
                block.remove();
            });
            selectedBlocks.clear();
        }
    });

    // 作業スペースの初期化
    function initializeWorkspace() {
        const workspace = document.querySelector('#main-panel .panel-content');
        workspace.style.position = 'relative';
        
        // ドロップ時の処理
        workspace.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'copy';
        });

        workspace.addEventListener('drop', (e) => {
            e.preventDefault();
            const blockType = e.dataTransfer.getData('text/plain');
            const block = blockTypes[blockType];
            
            if (block) {
                createBlock(
                    blockType,
                    e.clientX - workspace.getBoundingClientRect().left,
                    e.clientY - workspace.getBoundingClientRect().top
                );
            }
        });
    }

    // ブロックを作成する関数を更新
    function createBlockOnCanvas(type, data, x, y) {
        const blockElement = document.createElement('div');
        blockElement.className = `canvas-block ${type}-block`; // クラスを追加
        blockElement.style.position = 'absolute';
        blockElement.style.left = `${x}px`;
        blockElement.style.top = `${y}px`;
        blockElement.innerHTML = `
            ${data.icon} ${data.name}
            <div class="input-endpoint" style="position: absolute; top: -5px; left: 50%; transform: translateX(-50%);"></div>
            <div class="output-endpoint" style="position: absolute; bottom: -5px; left: 50%; transform: translateX(-50%);"></div>
        `;

        // エンドポイントの初期化
        initializeBlockEndpoints(blockElement);

        // ブロックのドラッグ機能
        let isDragging = false;
        let currentX;
        let currentY;
        let initialX;
        let initialY;

        blockElement.addEventListener('mousedown', dragStart);
        document.addEventListener('mousemove', drag);
        document.addEventListener('mouseup', dragEnd);

        function dragStart(e) {
            initialX = e.clientX - blockElement.offsetLeft;
            initialY = e.clientY - blockElement.offsetTop;
            isDragging = true;
        }

        function drag(e) {
            if (isDragging) {
                e.preventDefault();
                currentX = e.clientX - initialX;
                currentY = e.clientY - initialY;
                blockElement.style.left = `${currentX}px`;
                blockElement.style.top = `${currentY}px`;
                jsPlumbInstance.revalidate(blockElement); // jsPlumbに再描画を指示
            }
        }

        function dragEnd() {
            isDragging = false;
        }

        // クリックで設定パネルを表示
        blockElement.addEventListener('click', () => {
            showBlockSettings(type, data, blockElement);
        });

        document.getElementById('programmingCanvas').appendChild(blockElement);
    }

    // ブロックをドラッグ可能にする
    function makeBlockDraggable(blockElement) {
        let isDragging = false;
        let currentX;
        let currentY;
        let initialX;
        let initialY;
        
        blockElement.addEventListener('mousedown', dragStart);
        document.addEventListener('mousemove', drag);
        document.addEventListener('mouseup', dragEnd);
        
        function dragStart(e) {
            initialX = e.clientX - blockElement.offsetLeft;
            initialY = e.clientY - blockElement.offsetTop;
            
            if (e.target === blockElement) {
                isDragging = true;
            }
        }
        
        function drag(e) {
            if (isDragging) {
                e.preventDefault();
                currentX = e.clientX - initialX;
                currentY = e.clientY - initialY;
                
                blockElement.style.left = `${currentX}px`;
                blockElement.style.top = `${currentY}px`;
            }
        }
        
        function dragEnd() {
            isDragging = false;
        }
    }

    // スタイルの追加
    const styles = `
        .workspace-block {
            padding: 10px;
            border-radius: 5px;
            min-width: 150px;
            color: white;
            box-shadow: 0 2px 5px rgba(0,0,0,0.2);
            cursor: move;
        }
        
        .block-header {
            display: flex;
            align-items: center;
            margin-bottom: 10px;
        }
        
        .block-icon {
            margin-right: 8px;
        }
        
        .block-ports {
            display: flex;
            flex-direction: column;
            gap: 8px;
        }
        
        .input-port, .output-port {
            display: flex;
            align-items: center;
            padding: 4px;
        }
        
        .port-point {
            width: 12px;
            height: 12px;
            background: white;
            border-radius: 50%;
            margin: 0 8px;
        }
        
        .port-label {
            font-size: 12px;
        }
        
        .input-port {
            justify-content: flex-start;
        }
        
        .output-port {
            justify-content: flex-end;
        }
    `;

    // スタイルを適用
    const styleSheet = document.createElement('style');
    styleSheet.textContent = styles;
    document.head.appendChild(styleSheet);
    
    initializeBlockPalette();
    initializeWorkspace();
    initializeResizers();

    // ブロッククリック時の設定パネル表示
    document.addEventListener('click', (e) => {
        const block = e.target.closest('.workspace-block');
        if (block) {
            const blockType = block.dataset.blockType;
            showBlockSettings(blockType, blocks[blockType], block);
        }
    });

    // キャンバスの初期化
    function initializeCanvas() {
        const canvas = document.getElementById('programmingCanvas');
        
        canvas.addEventListener('dragover', (e) => {
            e.preventDefault();
        });

        canvas.addEventListener('drop', (e) => {
            e.preventDefault();
            const type = e.dataTransfer.getData('text/plain');
            const blockData = blocks[type];
            
            if (blockData) {
                const rect = canvas.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                
                createBlockOnCanvas(type, blockData, x, y); // ここでブロックを作成
            }
        });
    }

    // デバッグ用のログ
    console.log('スクリプトが読み込まれました');

    // ドラッグ開始時の処理
    document.querySelectorAll('.toolbox-block').forEach(block => {
        block.addEventListener('dragstart', function(e) {
            console.log('ドラッグ開始');
            // 必要な情報だけを保存
            const color = block.style.backgroundColor;
            const text = block.textContent;
            e.dataTransfer.setData('text/plain', JSON.stringify({color, text}));
        });
    });

    // キャンバスでドラッグオーバー時の処理
    canvas.addEventListener('dragover', function(e) {
        e.preventDefault();
    });

    // キャンバスでドロップ時の処理
    canvas.addEventListener('drop', function(e) {
        e.preventDefault();
        console.log('ドロップ');
        
        try {
            // ドロップ位置の取得
            const rect = canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            // ドロップされたデータの取得
            const data = JSON.parse(e.dataTransfer.getData('text/plain'));

            // 新しいブロックの作成
            const newBlock = document.createElement('div');
            newBlock.className = 'canvas-block';
            newBlock.style.position = 'absolute';
            newBlock.style.left = x + 'px';
            newBlock.style.top = y + 'px';
            newBlock.style.backgroundColor = data.color;
            newBlock.textContent = data.text;

            // キャンバスに追加
            canvas.appendChild(newBlock);
            console.log('ブロック作成成功');
        } catch (error) {
            console.error('エラー:', error);
        }
    });
});
