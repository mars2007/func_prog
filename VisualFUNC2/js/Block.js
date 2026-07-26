class Block {
    constructor(type, label) {
        this.type = type;
        this.label = label;
        this.element = this.createElement();
        this.position = { x: 0, y: 0 };
        this.isDragging = false;
        this.dragOffset = { x: 0, y: 0 };
        
        this.setupDragHandlers();
    }

    createElement() {
        const element = document.createElement('div');
        element.className = 'block';
        element.setAttribute('data-type', this.type);
        element.textContent = this.label;
        
        // ブロックの色を設定
        const colors = {
            'input': '#4CAF50',    // 緑
            'map': '#2196F3',      // 青
            'filter': '#FF9800',   // オレンジ
            'reduce': '#9C27B0',   // 紫
            'sort': '#795548',     // 茶
            'concat': '#607D8B',   // グレー
            'output': '#f44336'    // 赤
        };
        
        element.style.backgroundColor = colors[this.type] || '#333';
        element.style.position = 'absolute';
        element.style.cursor = 'move';
        
        return element;
    }

    setupDragHandlers() {
        // マウスダウンイベント
        this.element.addEventListener('mousedown', (e) => {
            e.preventDefault();
            this.isDragging = true;
            const rect = this.element.getBoundingClientRect();
            this.dragOffset = {
                x: e.clientX - rect.left,
                y: e.clientY - rect.top
            };
            
            // ドラッグ中のブロックを最前面に
            this.element.style.zIndex = '1000';
        });

        // マウスムーブイベント
        document.addEventListener('mousemove', (e) => {
            if (!this.isDragging) return;
            
            const canvas = document.getElementById('canvas');
            const canvasRect = canvas.getBoundingClientRect();
            
            // キャンバス内での位置を計算
            let x = e.clientX - canvasRect.left - this.dragOffset.x;
            let y = e.clientY - canvasRect.top - this.dragOffset.y;
            
            // キャンバス内に収まるように制限
            x = Math.max(0, Math.min(x, canvas.offsetWidth - this.element.offsetWidth));
            y = Math.max(0, Math.min(y, canvas.offsetHeight - this.element.offsetHeight));
            
            this.setPosition(x, y);
        });

        // マウスアップイベント
        document.addEventListener('mouseup', () => {
            if (this.isDragging) {
                this.isDragging = false;
                this.element.style.zIndex = '1';
            }
        });
    }

    setPosition(x, y) {
        this.position = { x, y };
        this.element.style.left = `${x}px`;
        this.element.style.top = `${y}px`;
    }
}