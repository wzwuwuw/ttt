// ==================== 音效管理 ====================

class SoundManager {
    constructor() {
        this.audioContext = null;
        this.enabled = true;
        this.volume = 0.3; // 默认音量30%
        this.currentSoundType = 0; // 当前音效类型索引
        this.soundTypes = [
            { name: '轻柔', icon: '🍃' },
            { name: '清脆', icon: '✨' },
            { name: '温和', icon: '🌸' },
            { name: '活泼', icon: '🎵' },
            { name: '优雅', icon: '🎹' }
        ];
        this.init();
    }

    init() {
        // 创建音频上下文
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.audioContext = new AudioContext();
        } catch (e) {
            console.log('Web Audio API 不支持');
            this.enabled = false;
        }
    }

    // 生成翻页音效 - 根据当前类型
    playPageTurn() {
        if (!this.enabled || !this.audioContext) return;

        switch (this.currentSoundType) {
            case 0:
                this.playPageTurnSoft();
                break;
            case 1:
                this.playPageTurnCrisp();
                break;
            case 2:
                this.playPageTurnGentle();
                break;
            case 3:
                this.playPageTurnLively();
                break;
            case 4:
                this.playPageTurnElegant();
                break;
            default:
                this.playPageTurnSoft();
        }
    }

    // 音效1：轻柔（原版）
    playPageTurnSoft() {
        const now = this.audioContext.currentTime;
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(800, now);
        oscillator.frequency.exponentialRampToValueAtTime(400, now + 0.1);

        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(this.volume * 0.5, now + 0.02);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.15);

        oscillator.start(now);
        oscillator.stop(now + 0.15);
    }

    // 音效2：清脆
    playPageTurnCrisp() {
        const now = this.audioContext.currentTime;
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        oscillator.type = 'triangle';
        oscillator.frequency.setValueAtTime(1200, now);
        oscillator.frequency.exponentialRampToValueAtTime(600, now + 0.08);

        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(this.volume * 0.6, now + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.1);

        oscillator.start(now);
        oscillator.stop(now + 0.1);
    }

    // 音效3：温和
    playPageTurnGentle() {
        const now = this.audioContext.currentTime;
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(600, now);
        oscillator.frequency.exponentialRampToValueAtTime(300, now + 0.2);

        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(this.volume * 0.4, now + 0.03);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.2);

        oscillator.start(now);
        oscillator.stop(now + 0.2);
    }

    // 音效4：活泼
    playPageTurnLively() {
        const now = this.audioContext.currentTime;
        
        // 创建两个音符的和弦效果
        for (let i = 0; i < 2; i++) {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);

            oscillator.type = 'sine';
            const freq = i === 0 ? 1000 : 1200;
            oscillator.frequency.setValueAtTime(freq, now);
            oscillator.frequency.exponentialRampToValueAtTime(freq * 0.5, now + 0.12);

            gainNode.gain.setValueAtTime(0, now);
            gainNode.gain.linearRampToValueAtTime(this.volume * 0.3, now + 0.01);
            gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.12);

            oscillator.start(now);
            oscillator.stop(now + 0.12);
        }
    }

    // 音效5：优雅
    playPageTurnElegant() {
        const now = this.audioContext.currentTime;
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(900, now);
        oscillator.frequency.exponentialRampToValueAtTime(450, now + 0.18);

        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(this.volume * 0.45, now + 0.04);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.18);

        oscillator.start(now);
        oscillator.stop(now + 0.18);
    }

    // 切换音效类型
    cycleSoundType() {
        this.currentSoundType = (this.currentSoundType + 1) % this.soundTypes.length;
        const currentType = this.soundTypes[this.currentSoundType];
        console.log(`切换音效: ${currentType.icon} ${currentType.name}`);
        
        // 播放预览
        this.playPageTurn();
        
        return currentType;
    }

    // 获取当前音效类型
    getCurrentSoundType() {
        return this.soundTypes[this.currentSoundType];
    }

    // 生成按钮点击音效
    playClick() {
        if (!this.enabled || !this.audioContext) return;

        const now = this.audioContext.currentTime;

        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        // 短促的点击声
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(1200, now);
        oscillator.frequency.exponentialRampToValueAtTime(800, now + 0.05);

        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(this.volume * 0.3, now + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.05);

        oscillator.start(now);
        oscillator.stop(now + 0.05);
    }

    // 切换音效开关
    toggle() {
        this.enabled = !this.enabled;
        console.log('音效', this.enabled ? '开启' : '关闭');
        return this.enabled;
    }

    // 设置音量
    setVolume(vol) {
        this.volume = Math.max(0, Math.min(1, vol));
    }

    // 恢复音频上下文（某些浏览器需要用户交互后才能播放）
    resume() {
        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
    }
}

// 创建全局音效管理器实例
window.soundManager = new SoundManager();

// 页面加载后恢复音频上下文
document.addEventListener('DOMContentLoaded', () => {
    // 用户首次交互时恢复音频上下文
    const resumeAudio = () => {
        if (window.soundManager) {
            window.soundManager.resume();
        }
        document.removeEventListener('click', resumeAudio);
        document.removeEventListener('keydown', resumeAudio);
    };

    document.addEventListener('click', resumeAudio);
    document.addEventListener('keydown', resumeAudio);
});
