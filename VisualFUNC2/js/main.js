document.addEventListener('DOMContentLoaded', () => {
    const canvas = new BlockCanvas();

    // アクションボタンのイベントハンドラを設定
    document.querySelector('.execute').addEventListener('click', () => {
        console.log('実行ボタンがクリックされました');
    });

    document.querySelector('.clear').addEventListener('click', () => {
        // キャンバスをクリア
        document.getElementById('canvas').innerHTML = '';
        canvas.blocks = [];
    });

    document.querySelector('.save').addEventListener('click', () => {
        console.log('保存ボタンがクリックされました');
    });

    document.querySelector('.load').addEventListener('click', () => {
        console.log('読込ボタンがクリックされました');
    });
});