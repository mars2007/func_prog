class BlockCanvas {
    constructor() {
        this.canvas = document.getElementById('canvas');
        this.blocks = [];
        this.setupToolbarHandlers();
    }

    setupToolbarHandlers() {
        // ツールバーの全ボタンにイベントリスナーを設定
        document.querySelectorAll('.toolbar-button').forEach(button => {
            button.addEventListener('click', () => {
                const type = button.getAttribute('data-type');
                const label = this.getBlockLabel(type);
                this.addBlock(type, label);
            });
        });
    }

    getBlockLabel(type) {
        // ブロックタイプに応じたラベルを返す
        const labels = {
            'input': '入力',
            'map': 'マップ',
            'filter': 'フィルタ',
            'reduce': '集約',
            'sort': 'ソート',
            'concat': '結合',
            'output': '出力'
        };
        return labels[type] || type;
    }

    addBlock(type, label) {
        const block = new Block(type, label);
        this.blocks.push(block);
        this.canvas.appendChild(block.element);
        
        // キャンバス内のランダムな位置に配置
        const padding = 50;
        const x = Math.random() * (this.canvas.offsetWidth - 150) + padding;
        const y = Math.random() * (this.canvas.offsetHeight - 150) + padding;
        block.setPosition(x, y);

        // ブロックの初期設定
        this.setupBlockBehavior(block);
    }

    setupBlockBehavior(block) {
        // ブロックタイプに応じた振る舞いを設定
        switch(block.type) {
            case 'input':
                block.element.title = 'データを入力するブロックです';
                break;
            case 'map':
                block.element.title = 'データを変換するブロックです';
                break;
            case 'filter':
                block.element.title = 'データを絞り込むブロックです';
                break;
            case 'reduce':
                block.element.title = 'データを集計するブロックです';
                break;
            case 'sort':
                block.element.title = 'データを並び替えるブロックです';
                break;
            case 'concat':
                block.element.title = 'データを結合するブロックです';
                break;
            case 'output':
                block.element.title = '結果を表示するブロックです';
                break;
        }
    }
}