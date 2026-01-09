import { useState } from 'react';
import { Header } from '@/components/dashboard/Header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Brain, Target, Activity, Zap, Play, Loader2, CheckCircle2 } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { apiService } from '@/services/api';
import { toast } from 'sonner';

const Models = () => {
    const [isTraining, setIsTraining] = useState(false);
    const [progress, setProgress] = useState(0);
    const [metrics, setMetrics] = useState({
        accuracy: 94.2,
        auc: 0.96,
        status: 'Active'
    });

    const handleTrainModel = async () => {
        setIsTraining(true);
        setProgress(0);

        try {
            // Start training and get job_id
            const startResponse = await apiService.trainModel();

            if (startResponse.status !== 'started') {
                throw new Error('Failed to start training');
            }

            const jobId = startResponse.job_id;

            // Poll for progress updates
            const pollInterval = setInterval(async () => {
                try {
                    const progressData = await apiService.getTrainingProgress(jobId);

                    // Update progress from backend
                    setProgress(progressData.progress || 0);

                    // Check if training is complete
                    if (progressData.status === 'completed') {
                        clearInterval(pollInterval);

                        // Update metrics with result from backend
                        if (progressData.metrics) {
                            setMetrics({
                                accuracy: progressData.metrics.accuracy * 100,
                                auc: progressData.metrics.auc_score,
                                status: 'Active'
                            });
                            toast.success('Model trained successfully!', {
                                description: `New accuracy: ${(progressData.metrics.accuracy * 100).toFixed(1)}%`
                            });
                        }

                        setTimeout(() => {
                            setIsTraining(false);
                            setProgress(0);
                        }, 1500);
                    } else if (progressData.status === 'error') {
                        clearInterval(pollInterval);
                        toast.error('Training failed', {
                            description: progressData.message || 'An error occurred during training'
                        });
                        setIsTraining(false);
                        setProgress(0);
                    }
                } catch (err) {
                    console.error('Error polling progress:', err);
                }
            }, 200); // Poll every 200ms for faster updates

        } catch (error) {
            console.error(error);
            toast.error('Failed to start model training');
            setIsTraining(false);
            setProgress(0);
        }
    };

    return (
        <div className="min-h-screen bg-background">
            <Header />

            <main className="container mx-auto px-6 py-8">
                <div className="mb-8">
                    <h2 className="text-2xl font-bold tracking-tight">ML Models</h2>
                    <p className="text-muted-foreground mt-1">
                        Machine learning models for loan default prediction
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                    <Card className="border-primary/20 bg-primary/5">
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <CardTitle className="text-lg">XGBoost Classifier</CardTitle>
                                <Brain className="h-5 w-5 text-primary" />
                            </div>
                            <CardDescription>Primary prediction model</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Accuracy</span>
                                    <span className="font-semibold text-primary">{metrics.accuracy.toFixed(1)}%</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">AUC Score</span>
                                    <span className="font-semibold">{metrics.auc}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Status</span>
                                    <div className="flex items-center gap-1.5 text-green-600 font-semibold">
                                        <span className="relative flex h-2 w-2">
                                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                                        </span>
                                        {metrics.status}
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <CardTitle className="text-lg">Random Forest</CardTitle>
                                <Target className="h-5 w-5 text-primary" />
                            </div>
                            <CardDescription>Ensemble baseline model</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Accuracy</span>
                                    <span className="font-semibold">91.8%</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">AUC Score</span>
                                    <span className="font-semibold">0.93</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Status</span>
                                    <span className="text-yellow-600 font-semibold">Standby</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <CardTitle className="text-lg">Neural Network</CardTitle>
                                <Activity className="h-5 w-5 text-primary" />
                            </div>
                            <CardDescription>Deep learning model</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Accuracy</span>
                                    <span className="font-semibold">92.5%</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">AUC Score</span>
                                    <span className="font-semibold">0.94</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Status</span>
                                    <span className="text-muted-foreground font-semibold">Inactive</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <Card className="overflow-hidden">
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <Zap className="h-5 w-5 text-primary" />
                            <CardTitle>Model Training & Deployment</CardTitle>
                        </div>
                        <CardDescription>
                            Train a new version of the XGBoost classifier using the latest dataset.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="flex flex-col md:flex-row items-center justify-between gap-6 p-6 bg-muted/30 rounded-xl border border-border/50">
                            <div>
                                <h4 className="font-semibold mb-1">Trigger Training Pipeline</h4>
                                <p className="text-sm text-muted-foreground max-w-md">
                                    This process will preprocess 1,000+ loan records, engineer features, train a new XGBoost model, and validate performance metrics.
                                </p>
                            </div>

                            {isTraining ? (
                                <div className="w-full md:w-64 space-y-2">
                                    <div className="flex justify-between text-xs font-medium">
                                        <span>Training in progress...</span>
                                        <span>{progress}%</span>
                                    </div>
                                    <Progress value={progress} className="h-2" />
                                </div>
                            ) : (
                                <Button size="lg" onClick={handleTrainModel} className="w-full md:w-auto min-w-[160px] gap-2">
                                    <Play className="h-4 w-4" /> Start Training
                                </Button>
                            )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="flex items-start gap-3 p-4 rounded-lg border bg-card">
                                <div className="p-2 rounded-full bg-primary/10 text-primary">
                                    <CheckCircle2 className="h-4 w-4" />
                                </div>
                                <div>
                                    <div className="font-medium text-sm">Data Preprocessing</div>
                                    <div className="text-xs text-muted-foreground mt-1">Cleaning and normalization of numerical features</div>
                                </div>
                            </div>
                            <div className="flex items-start gap-3 p-4 rounded-lg border bg-card">
                                <div className="p-2 rounded-full bg-primary/10 text-primary">
                                    <CheckCircle2 className="h-4 w-4" />
                                </div>
                                <div>
                                    <div className="font-medium text-sm">Feature Engineering</div>
                                    <div className="text-xs text-muted-foreground mt-1">Creation of interaction terms and risk ratios</div>
                                </div>
                            </div>
                            <div className="flex items-start gap-3 p-4 rounded-lg border bg-card">
                                <div className="p-2 rounded-full bg-primary/10 text-primary">
                                    <CheckCircle2 className="h-4 w-4" />
                                </div>
                                <div>
                                    <div className="font-medium text-sm">Model Validation</div>
                                    <div className="text-xs text-muted-foreground mt-1">Cross-validation and AUC score calculation</div>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </main>
        </div>
    );
};

export default Models;
