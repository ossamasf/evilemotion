class ModernEvilEmotionApp {
    constructor() {
        this.currentSection = 'questionnaire-section';
        this.recording = false;
        this.mediaRecorder = null;
        this.audioChunks = [];
        this.recordingTime = 0;
        this.timerInterval = null;
        this.visualizerInterval = null;
        
        this.initializeEventListeners();
        this.loadHistory();
        this.updateProgressIndicator();
    }

    initializeEventListeners() {
        // Navigation
        document.getElementById('next-to-voice').addEventListener('click', () => {
            this.showSection('voice-section');
        });

        document.getElementById('new-analysis').addEventListener('click', () => {
            this.showSection('questionnaire-section');
            this.resetForm();
        });

        document.getElementById('export-btn').addEventListener('click', () => {
            this.exportReport();
        });

        // Sliders
        this.setupSliders();

        // Enregistrement vocal
        document.getElementById('record-btn').addEventListener('click', () => {
            this.startRecording();
        });

        document.getElementById('stop-btn').addEventListener('click', () => {
            this.stopRecording();
        });

        document.getElementById('analyze-btn').addEventListener('click', () => {
            this.analyzeEmotions();
        });
    }

    setupSliders() {
        const sliders = [
            { id: 'stress', valueId: 'stress-value' },
            { id: 'anger', valueId: 'anger-value' },
            { id: 'anxiety', valueId: 'anxiety-value' }
        ];

        sliders.forEach(slider => {
            const element = document.getElementById(slider.id);
            const valueElement = document.getElementById(slider.valueId);
            
            element.addEventListener('input', () => {
                valueElement.textContent = element.value;
                this.animateValueChange(valueElement);
            });
        });
    }

    animateValueChange(element) {
        element.style.transform = 'scale(1.2)';
        setTimeout(() => {
            element.style.transform = 'scale(1)';
        }, 200);
    }

    showSection(sectionId) {
        document.querySelectorAll('.app-section').forEach(section => {
            section.classList.remove('active');
        });
        
        document.getElementById(sectionId).classList.add('active');
        this.currentSection = sectionId;
        this.updateProgressIndicator();
    }

    updateProgressIndicator() {
        const steps = document.querySelectorAll('.progress-step');
        steps.forEach(step => step.classList.remove('active'));
        
        switch(this.currentSection) {
            case 'questionnaire-section':
                document.querySelector('[data-step="1"]').classList.add('active');
                break;
            case 'voice-section':
                document.querySelector('[data-step="2"]').classList.add('active');
                break;
            case 'dashboard-section':
                document.querySelector('[data-step="3"]').classList.add('active');
                break;
        }
    }

    async startRecording() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ 
                audio: {
                    echoCancellation: true,
                    noiseSuppression: true,
                    autoGainControl: true
                } 
            });
            
            this.mediaRecorder = new MediaRecorder(stream, {
                mimeType: 'audio/webm;codecs=opus'
            });
            
            this.audioChunks = [];
            
            this.mediaRecorder.ondataavailable = (event) => {
                this.audioChunks.push(event.data);
            };
            
            this.mediaRecorder.onstop = () => {
                const audioBlob = new Blob(this.audioChunks, { type: 'audio/webm' });
                const audioUrl = URL.createObjectURL(audioBlob);
                const audioPlayback = document.getElementById('audio-playback');
                const audioPreview = document.getElementById('audio-preview');
                
                audioPlayback.src = audioUrl;
                audioPreview.style.display = 'block';
                document.getElementById('analyze-btn').disabled = false;
                
                // Arrêter tous les tracks
                stream.getTracks().forEach(track => track.stop());
            };
            
            this.mediaRecorder.start(1000); // Collect data every second
            this.recording = true;
            this.startTimer();
            this.startVisualizer();
            
            document.getElementById('record-btn').disabled = true;
            document.getElementById('stop-btn').disabled = false;
            
        } catch (error) {
            console.error('Erreur d\'accès au microphone:', error);
            this.showNotification('Impossible d\'accéder au microphone. Vérifiez les permissions.', 'error');
        }
    }

    stopRecording() {
        if (this.mediaRecorder && this.recording) {
            this.mediaRecorder.stop();
            this.recording = false;
            this.stopTimer();
            this.stopVisualizer();
            
            document.getElementById('record-btn').disabled = false;
            document.getElementById('stop-btn').disabled = true;
        }
    }

    startTimer() {
        this.recordingTime = 0;
        this.updateTimerDisplay();
        this.updateProgressRing(0);
        
        this.timerInterval = setInterval(() => {
            this.recordingTime++;
            this.updateTimerDisplay();
            this.updateProgressRing(this.recordingTime);
            
            // Arrêt automatique après 60 secondes
            if (this.recordingTime >= 60) {
                this.stopRecording();
                this.showNotification('Enregistrement automatiquement arrêté après 60 secondes', 'info');
            }
        }, 1000);
    }

    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }

    updateTimerDisplay() {
        const minutes = Math.floor(this.recordingTime / 60);
        const seconds = this.recordingTime % 60;
        document.getElementById('timer').textContent = 
            `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }

    updateProgressRing(time) {
        const progress = (time / 60) * 326.56;
        const circle = document.querySelector('.progress-ring-circle');
        circle.style.strokeDashoffset = 326.56 - progress;
    }

    startVisualizer() {
        this.visualizerInterval = setInterval(() => {
            const bars = document.querySelectorAll('.visualizer .bar');
            bars.forEach(bar => {
                const randomHeight = Math.random() * 70 + 10;
                bar.style.height = `${randomHeight}px`;
            });
        }, 200);
    }

    stopVisualizer() {
        if (this.visualizerInterval) {
            clearInterval(this.visualizerInterval);
            this.visualizerInterval = null;
        }
    }

    analyzeEmotions() {
        this.showLoadingState();
        
        // Simulation de l'analyse avec un délai réaliste
        setTimeout(() => {
            const questionnaireScore = this.calculateQuestionnaireScore();
            const emotionDetails = this.calculateEmotionDetails();
            const voiceScore = this.simulateVoiceAnalysis();
            const globalScore = Math.round((questionnaireScore + voiceScore) / 2);
            
            this.displayResults(globalScore, emotionDetails);
            this.saveToHistory(globalScore, emotionDetails);
            this.showSection('dashboard-section');
            
            this.showNotification('Analyse terminée avec succès!', 'success');
        }, 3000);
    }

    calculateQuestionnaireScore() {
        const stress = parseInt(document.getElementById('stress').value);
        const anger = parseInt(document.getElementById('anger').value);
        const anxiety = parseInt(document.getElementById('anxiety').value);
        
        return Math.round((stress + anger + anxiety) * 3.33);
    }

    calculateEmotionDetails() {
        return {
            stress: parseInt(document.getElementById('stress').value) * 10,
            anger: parseInt(document.getElementById('anger').value) * 10,
            anxiety: parseInt(document.getElementById('anxiety').value) * 10
        };
    }

    simulateVoiceAnalysis() {
        // Simulation d'analyse vocale IA
        return Math.floor(Math.random() * 41) + 30;
    }

    displayResults(score, emotionDetails) {
        this.animateScore(score);
        this.updateEmotionBars(emotionDetails);
        this.generateRecommendations(score, emotionDetails);
    }

    animateScore(targetScore) {
        const scoreElement = document.getElementById('global-score');
        const progressRing = document.querySelector('.score-ring-progress');
        const progress = 565.48 - (targetScore / 100) * 565.48;
        
        let currentScore = 0;
        const duration = 2000;
        const steps = 60;
        const increment = targetScore / steps;
        const stepTime = duration / steps;
        
        progressRing.style.strokeDashoffset = 565.48;
        
        const timer = setInterval(() => {
            currentScore += increment;
            if (currentScore >= targetScore) {
                currentScore = targetScore;
                clearInterval(timer);
            }
            
            scoreElement.textContent = Math.round(currentScore);
            const currentProgress = 565.48 - (currentScore / 100) * 565.48;
            progressRing.style.strokeDashoffset = currentProgress;
        }, stepTime);
        
        document.getElementById('score-title').textContent = this.getScoreTitle(targetScore);
        document.getElementById('score-description').textContent = this.getScoreDescription(targetScore);
    }

    updateEmotionBars(emotionDetails) {
        Object.keys(emotionDetails).forEach(emotion => {
            const value = emotionDetails[emotion];
            const valueElement = document.getElementById(`detail-${emotion}`);
            const barFill = document.querySelector(`[data-emotion="${emotion}"] .bar-fill`);
            
            valueElement.textContent = value;
            
            setTimeout(() => {
                barFill.style.width = `${value}%`;
                barFill.setAttribute('data-value', value);
            }, 500);
        });
    }

    getScoreTitle(score) {
        if (score >= 80) return 'Attention Requise 🚨';
        if (score >= 60) return 'Émotions Élevées ⚠️';
        if (score >= 40) return 'État Modéré 🔄';
        if (score >= 20) return 'Équilibre Bon ✅';
        return 'Excellent Équilibre 🌟';
    }

    getScoreDescription(score) {
        if (score >= 80) return 'Votre état émotionnel nécessite une attention particulière.';
        if (score >= 60) return 'Prenez le temps de vous recentrer et de vous détendre.';
        if (score >= 40) return 'Vous gérez bien vos émotions dans l\'ensemble.';
        if (score >= 20) return 'Votre équilibre émotionnel est très bon.';
        return 'Félicitations pour votre excellente gestion émotionnelle !';
    }

    generateRecommendations(score, emotionDetails) {
        const recommendationsList = document.getElementById('recommendations-list');
        recommendationsList.innerHTML = '';
        
        const recommendations = this.getRecommendationsBasedOnScore(score, emotionDetails);
        
        recommendations.forEach((rec, index) => {
            setTimeout(() => {
                const div = document.createElement('div');
                div.className = 'recommendation-item';
                div.innerHTML = `
                    <i class="fas fa-check-circle" style="color: var(--success); margin-right: 8px;"></i>
                    ${rec}
                `;
                div.style.opacity = '0';
                div.style.transform = 'translateX(-20px)';
                recommendationsList.appendChild(div);
                
                setTimeout(() => {
                    div.style.opacity = '1';
                    div.style.transform = 'translateX(0)';
                }, 50);
            }, index * 200);
        });
    }

    getRecommendationsBasedOnScore(score, emotions) {
        const recommendations = [];
        
        if (score >= 70) {
            recommendations.push(
                'Pratiquez la respiration 4-7-8 pendant 5 minutes',
                'Contactez un proche pour partager vos ressentis',
                'Faites une pause de 15 minutes dans un environnement calme',
                'Écoutez une méditation guidée pour apaiser l\'esprit'
            );
        } else if (score >= 50) {
            recommendations.push(
                'Marchez 10 minutes en pleine conscience',
                'Écoutez de la musique relaxante sans distractions',
                'Pratiquez la gratitude en notant 3 choses positives',
                'Hydratez-vous régulièrement tout au long de la journée'
            );
        } else {
            recommendations.push(
                'Maintenez vos routines de bien-être actuelles',
                'Partagez vos techniques avec votre entourage',
                'Continuez la pratique régulière de la pleine conscience',
                'Célébrez vos progrès en matière de gestion émotionnelle'
            );
        }
        
        // Recommandations spécifiques basées sur les émotions dominantes
        if (emotions.stress >= 70) {
            recommendations.push('Essayez la technique de relaxation musculaire progressive');
        }
        if (emotions.anger >= 70) {
            recommendations.push('Pratiquez l\'écriture expressive pour libérer les tensions');
        }
        if (emotions.anxiety >= 70) {
            recommendations.push('Utilisez la technique du grounding 5-4-3-2-1');
        }
        
        return recommendations.slice(0, 5); // Limiter à 5 recommandations
    }

    saveToHistory(score, emotionDetails) {
        const history = this.getHistory();
        const analysis = {
            score: score,
            emotions: emotionDetails,
            date: new Date().toISOString(),
            interpretation: this.getScoreTitle(score)
        };
        
        history.unshift(analysis);
        if (history.length > 5) history.pop();
        
        localStorage.setItem('evilEmotionHistory', JSON.stringify(history));
        this.displayHistory();
    }

    getHistory() {
        return JSON.parse(localStorage.getItem('evilEmotionHistory') || '[]');
    }

    loadHistory() {
        this.displayHistory();
    }

    displayHistory() {
        const historyList = document.getElementById('history-list');
        const history = this.getHistory();
        
        historyList.innerHTML = '';
        
        if (history.length === 0) {
            historyList.innerHTML = '<div class="history-item">Aucune analyse précédente</div>';
            return;
        }
        
        history.forEach((item, index) => {
            setTimeout(() => {
                const date = new Date(item.date).toLocaleDateString('fr-FR', {
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit'
                });
                
                const div = document.createElement('div');
                div.className = 'history-item';
                div.innerHTML = `
                    <div style="display: flex; justify-content: between; align-items: start; margin-bottom: 8px;">
                        <strong style="font-size: 1.1em;">Score: ${item.score}/100</strong>
                        <small style="color: var(--gray-600);">${date}</small>
                    </div>
                    <div style="color: var(--gray-600); font-size: 0.9em;">${item.interpretation}</div>
                `;
                div.style.opacity = '0';
                div.style.transform = 'translateY(10px)';
                historyList.appendChild(div);
                
                setTimeout(() => {
                    div.style.opacity = '1';
                    div.style.transform = 'translateY(0)';
                }, 50);
            }, index * 100);
        });
    }

    showLoadingState() {
        const analyzeBtn = document.getElementById('analyze-btn');
        const originalText = analyzeBtn.innerHTML;
        
        analyzeBtn.disabled = true;
        analyzeBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i><span>Analyse en cours...</span>';
        
        setTimeout(() => {
            analyzeBtn.disabled = false;
            analyzeBtn.innerHTML = originalText;
        }, 3000);
    }

    resetForm() {
        // Réinitialiser les sliders
        ['stress', 'anger', 'anxiety'].forEach(id => {
            const slider = document.getElementById(id);
            const valueElement = document.getElementById(`${id}-value`);
            slider.value = 5;
            valueElement.textContent = '5';
        });
        
        // Réinitialiser l'enregistrement
        document.getElementById('timer').textContent = '00:00';
        document.getElementById('audio-preview').style.display = 'none';
        document.getElementById('analyze-btn').disabled = true;
        this.updateProgressRing(0);
    }

    exportReport() {
        const score = document.getElementById('global-score').textContent;
        const title = document.getElementById('score-title').textContent;
        const description = document.getElementById('score-description').textContent;
        
        const report = `
RAPPORT D'ANALYSE ÉMOTIONNELLE - EVIL EMOTION
=============================================

Score Global: ${score}/100
Évaluation: ${title}
Description: ${description}

Date: ${new Date().toLocaleDateString('fr-FR')}
Heure: ${new Date().toLocaleTimeString('fr-FR')}

DÉTAIL DES ÉMOTIONS:
- Stress: ${document.getElementById('detail-stress').textContent}%
- Colère: ${document.getElementById('detail-anger').textContent}%
- Anxiété: ${document.getElementById('detail-anxiety').textContent}%

RECOMMANDATIONS:
${Array.from(document.querySelectorAll('.recommendation-item'))
    .map(item => item.textContent.trim())
    .join('\n')}

---
Généré par Evil Emotion AI - Votre partenaire en intelligence émotionnelle
        `;
        
        const blob = new Blob([report], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `rappot-emotionnel-${new Date().toISOString().split('T')[0]}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showNotification('Rapport exporté avec succès!', 'success');
    }

    showNotification(message, type = 'info') {
        // Créer une notification toast
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas fa-${this.getNotificationIcon(type)}"></i>
            <span>${message}</span>
        `;
        
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            background: this.getNotificationColor(type),
            color: 'white',
            padding: '15px 20px',
            borderRadius: '10px',
            boxShadow: 'var(--shadow-lg)',
            zIndex: '1000',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            transform: 'translateX(400px)',
            opacity: '0',
            transition: 'all 0.3s ease'
        });
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
            notification.style.opacity = '1';
        }, 100);
        
        setTimeout(() => {
            notification.style.transform = 'translateX(400px)';
            notification.style.opacity = '0';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 4000);
    }

    getNotificationIcon(type) {
        const icons = {
            success: 'check-circle',
            error: 'exclamation-circle',
            warning: 'exclamation-triangle',
            info: 'info-circle'
        };
        return icons[type] || 'info-circle';
    }

    getNotificationColor(type) {
        const colors = {
            success: 'var(--success)',
            error: 'var(--danger)',
            warning: 'var(--warning)',
            info: 'var(--primary)'
        };
        return colors[type] || 'var(--primary)';
    }
}

// Initialiser l'application
document.addEventListener('DOMContentLoaded', () => {
    new ModernEvilEmotionApp();
});