// 郝哥瓜摊 - 音频系统（Web Audio API 合成）
// BGM 与音效均为程序生成，无需外部音频文件

class GameAudio {
    constructor() {
        this.ctx = null;
        this.masterGain = null;
        this.bgmGain = null;
        this.sfxGain = null;
        this.bgmEnabled = true;
        this.sfxEnabled = true;
        this.isPlaying = false;
        this.bgmNodes = [];
        this.nextNoteTime = 0;
        this.beatIndex = 0;
        this.bpm = 92;
        this.lookahead = 0.1;
        this.scheduleTimer = null;
        this.scale = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25]; // C D E G A C
        this.melody = [0, 2, 4, 2, 0, -1, 2, 4, 5, 4, 2, 0, -1, 0, 2, 4];
    }

    init() {
        if (this.ctx) return;
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioContext();
            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.value = 0.5;
            this.masterGain.connect(this.ctx.destination);

            this.bgmGain = this.ctx.createGain();
            this.bgmGain.gain.value = 0.35;
            this.bgmGain.connect(this.masterGain);

            this.sfxGain = this.ctx.createGain();
            this.sfxGain.gain.value = 0.45;
            this.sfxGain.connect(this.masterGain);
        } catch (e) {
            console.warn('[音频] Web Audio API 初始化失败', e);
        }
    }

    resume() {
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => {});
        }
    }

    setBGMEnabled(enabled) {
        this.bgmEnabled = enabled;
        if (this.bgmGain) {
            this.bgmGain.gain.cancelScheduledValues(this.ctx.currentTime);
            this.bgmGain.gain.setTargetAtTime(enabled ? 0.35 : 0, this.ctx.currentTime, 0.2);
        }
        if (enabled && !this.isPlaying) {
            this.playBGM();
        } else if (!enabled && this.isPlaying) {
            this.stopBGM();
        }
    }

    setSFXEnabled(enabled) {
        this.sfxEnabled = enabled;
    }

    playBGM() {
        if (!this.ctx) this.init();
        if (!this.ctx || this.isPlaying) return;
        this.resume();
        this.isPlaying = true;
        this.nextNoteTime = this.ctx.currentTime + 0.05;
        this.beatIndex = 0;
        this.scheduleLoop();
    }

    stopBGM() {
        this.isPlaying = false;
        if (this.scheduleTimer) {
            clearTimeout(this.scheduleTimer);
            this.scheduleTimer = null;
        }
        this.bgmNodes.forEach(n => {
            try {
                if (n.stop) n.stop();
                if (n.disconnect) n.disconnect();
            } catch (e) {}
        });
        this.bgmNodes = [];
    }

    scheduleLoop() {
        if (!this.isPlaying || !this.ctx) return;
        const secondsPerBeat = 60 / this.bpm;
        while (this.nextNoteTime < this.ctx.currentTime + this.lookahead) {
            this.scheduleBeat(this.nextNoteTime, secondsPerBeat);
            this.nextNoteTime += secondsPerBeat / 2;
            this.beatIndex++;
        }
        this.scheduleTimer = setTimeout(() => this.scheduleLoop(), 25);
    }

    scheduleBeat(time, beatDur) {
        if (!this.bgmEnabled || !this.bgmGain) return;
        const step = this.beatIndex % 32;

        // 低音贝斯（每两拍）
        if (step % 4 === 0 || step % 4 === 2) {
            this.playTone(130.81, time, beatDur * 0.9, 'sine', 0.18, this.bgmGain);
        }

        // 主旋律
        if (step % 2 === 0) {
            const noteIndex = this.melody[(step / 2) % this.melody.length];
            if (noteIndex >= 0) {
                const freq = this.scale[noteIndex % this.scale.length];
                this.playTone(freq, time, beatDur * 0.85, 'triangle', 0.14, this.bgmGain);
                // 和声
                this.playTone(freq * 1.5, time + beatDur * 0.1, beatDur * 0.5, 'sine', 0.06, this.bgmGain);
            }
        }

        // 轻快节奏（模拟梆子/木鱼）
        if (step % 4 === 0 || step % 4 === 3) {
            this.playPercussion(time, step % 4 === 0 ? 0.12 : 0.06);
        }
    }

    playTone(freq, start, duration, type = 'sine', volume = 0.1, dest = null) {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(volume, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
        osc.connect(gain);
        gain.connect(dest || this.masterGain);
        osc.start(start);
        osc.stop(start + duration + 0.05);
        if (dest === this.bgmGain) {
            this.bgmNodes.push(osc, gain);
        }
        return osc;
    }

    playPercussion(time, volume) {
        if (!this.ctx || !this.bgmGain) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(800, time);
        osc.frequency.exponentialRampToValueAtTime(100, time + 0.05);
        gain.gain.setValueAtTime(volume, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.08);
        osc.connect(gain);
        gain.connect(this.bgmGain);
        osc.start(time);
        osc.stop(time + 0.1);
        this.bgmNodes.push(osc, gain);
    }

    playSFX(type) {
        if (!this.sfxEnabled) return;
        if (!this.ctx) this.init();
        if (!this.ctx) return;
        this.resume();
        const t = this.ctx.currentTime;
        switch (type) {
            case 'click':
                this.playTone(440, t, 0.08, 'sine', 0.15, this.sfxGain);
                break;
            case 'hover':
                this.playTone(523.25, t, 0.05, 'sine', 0.06, this.sfxGain);
                break;
            case 'success':
                this.playTone(523.25, t, 0.12, 'triangle', 0.18, this.sfxGain);
                this.playTone(659.25, t + 0.08, 0.18, 'triangle', 0.18, this.sfxGain);
                break;
            case 'error':
                this.playTone(200, t, 0.18, 'sawtooth', 0.15, this.sfxGain);
                this.playTone(150, t + 0.1, 0.2, 'sawtooth', 0.15, this.sfxGain);
                break;
            case 'coin':
                this.playTone(987.77, t, 0.1, 'sine', 0.12, this.sfxGain);
                this.playTone(1318.51, t + 0.05, 0.15, 'sine', 0.1, this.sfxGain);
                break;
            case 'coinBig':
                this.playTone(987.77, t, 0.15, 'sine', 0.2, this.sfxGain);
                this.playTone(1318.51, t + 0.05, 0.2, 'sine', 0.15, this.sfxGain);
                this.playTone(1567.98, t + 0.1, 0.25, 'sine', 0.1, this.sfxGain);
                break;
            case 'customer':
                this.playTone(329.63, t, 0.1, 'sine', 0.1, this.sfxGain);
                this.playTone(392.00, t + 0.08, 0.12, 'sine', 0.1, this.sfxGain);
                break;
            case 'warning':
                this.playTone(880, t, 0.15, 'square', 0.12, this.sfxGain);
                this.playTone(880, t + 0.18, 0.15, 'square', 0.12, this.sfxGain);
                break;
            case 'magnet':
                this.playTone(100, t, 0.3, 'sawtooth', 0.12, this.sfxGain);
                break;
            case 'cut':
                this.playNoise(t, 0.15, 0.12);
                break;
            case 'stall':
                // 类似原剧开场市场的嘈杂感：短促人声采样感
                this.playTone(261.63, t, 0.08, 'sawtooth', 0.08, this.sfxGain);
                this.playTone(196.00, t + 0.1, 0.1, 'sawtooth', 0.08, this.sfxGain);
                break;
            default:
                this.playTone(440, t, 0.08, 'sine', 0.1, this.sfxGain);
        }
    }

    playNoise(start, duration, volume) {
        if (!this.ctx) return;
        const bufferSize = this.ctx.sampleRate * duration;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.max(0, 1 - i / bufferSize);
        }
        const source = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        source.buffer = buffer;
        gain.gain.setValueAtTime(volume, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
        source.connect(gain);
        gain.connect(this.sfxGain);
        source.start(start);
    }
}

const gameAudio = new GameAudio();
