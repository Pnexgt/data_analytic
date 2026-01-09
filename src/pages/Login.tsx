import { GoogleLogin } from '@react-oauth/google';
import { useAuth } from '@/context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { TrendingUp, ShieldCheck, Zap, BarChart3, LockKeyhole } from 'lucide-react';
import loginBg from '@/assets/login-bg.png';

export default function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const from = location.state?.from?.pathname || "/";

    const handleSuccess = (credentialResponse: any) => {
        if (credentialResponse.credential) {
            login(credentialResponse.credential);
            navigate(from, { replace: true });
        }
    };

    return (
        <div className="min-h-screen bg-[#0f172a] flex font-sans text-slate-50">
            {/* Left Side - First Impression Zone */}
            <div className="hidden lg:flex w-[55%] relative overflow-hidden flex-col justify-between p-16">
                {/* Background Image & Overlay */}
                <div className="absolute inset-0 z-0">
                    <img
                        src={loginBg}
                        alt="Banking Architecture"
                        className="w-full h-full object-cover opacity-30 mix-blend-overlay blur-[2px]"
                    />
                    {/* Dark Navy Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-br from-slate-950/95 via-slate-900/90 to-blue-950/80" />
                    {/* Animated Grid Texture */}
                    <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-[0.03] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]" />
                </div>

                {/* Content Container */}
                <div className="relative z-10 flex flex-col h-full justify-center">
                    {/* Brand Badge */}
                    <div className="mb-10 animate-fade-in opacity-0" style={{ animationDelay: '0ms' }}>
                        <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-blue-500/10 backdrop-blur-md border border-blue-400/20 mb-8 w-fit hover:bg-blue-500/15 transition-colors cursor-default">
                            <TrendingUp className="w-5 h-5 text-blue-400" />
                            <span className="font-semibold tracking-wide text-blue-100/90 text-sm uppercase">LendSight Intelligence</span>
                        </div>

                        <h1 className="text-6xl font-extrabold tracking-tight mb-6 leading-[1.1]">
                            Next-Generation <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-400 to-teal-400 animate-gradient">
                                Loan Analytics
                            </span>
                        </h1>
                        <p className="text-xl text-slate-300/90 leading-relaxed max-w-2xl font-light">
                            Harness the power of data analytics and machine learning to assess risk, optimize portfolios, and drive smarter lending decisions.
                        </p>
                    </div>

                    {/* Feature Highlights - Business Focused */}
                    <div className="grid gap-5 max-w-xl">
                        {[
                            {
                                icon: ShieldCheck,
                                color: "text-emerald-400",
                                bg: "bg-emerald-400/10",
                                title: "AI-Driven Risk Detection",
                                desc: "Predict defaults with 94% accuracy using advanced ML models"
                            },
                            {
                                icon: BarChart3,
                                color: "text-blue-400",
                                bg: "bg-blue-400/10",
                                title: "Portfolio & KPI Analytics",
                                desc: "Deep-dive analysis of loan performance and trends"
                            },
                            {
                                icon: Zap,
                                color: "text-amber-400",
                                bg: "bg-amber-400/10",
                                title: "Real-Time Financial Insights",
                                desc: "Live monitoring dashboard for instant decision making"
                            }
                        ].map((feature, idx) => (
                            <div
                                key={idx}
                                className="group flex items-center gap-5 p-5 rounded-xl border border-white/5 bg-white/[0.03] hover:bg-white/[0.07] backdrop-blur-sm transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:shadow-black/20 hover:border-white/10 animate-slide-up opacity-0 cursor-default"
                                style={{ animationDelay: `${200 + (idx * 150)}ms` }}
                            >
                                <div className={`p-3.5 rounded-lg ${feature.bg} ${feature.color} ring-1 ring-inset ring-white/5 group-hover:scale-110 transition-transform duration-300`}>
                                    <feature.icon className="w-6 h-6" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-lg text-slate-100 group-hover:text-white transition-colors">{feature.title}</h3>
                                    <p className="text-sm text-slate-400 group-hover:text-slate-300 transition-colors">{feature.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Tech Architecture Badge */}
                    <div className="mt-12 pt-8 border-t border-white/10 animate-fade-in opacity-0" style={{ animationDelay: '800ms' }}>
                        <div className="flex flex-col gap-4">
                            <FooterLinks />
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Side - Professional Login */}
            <div className="w-full lg:w-[45%] flex items-center justify-center p-8 bg-[#0b1121] relative overflow-hidden">
                {/* Subtle Background Glows */}
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[100px] opacity-30 pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-cyan-600/5 rounded-full blur-[100px] opacity-20 pointer-events-none" />

                <div className="w-full max-w-md animate-fade-in z-10" style={{ animationDelay: '100ms' }}>

                    {/* Login Card */}
                    <div className="bg-slate-900/40 backdrop-blur-xl border border-white/5 p-10 rounded-3xl shadow-2xl shadow-black/50 ring-1 ring-white/5">
                        <div className="text-center mb-10">
                            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-tr from-blue-600 to-cyan-500 mb-6 shadow-lg shadow-blue-500/30">
                                <LockKeyhole className="w-6 h-6 text-white" />
                            </div>
                            <h2 className="text-3xl font-bold tracking-tight text-white mb-3">Welcome Back</h2>
                            <p className="text-slate-400">Sign in to access your analytics dashboard</p>
                        </div>

                        <div className="space-y-6">
                            {/* Demo Login */}
                            <button
                                onClick={() => {
                                    login('DEMO_TOKEN');
                                    navigate(from, { replace: true });
                                }}
                                className="group w-full py-4 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white rounded-xl font-semibold transition-all duration-300 shadow-lg shadow-blue-500/25 hover:shadow-cyan-500/40 hover:-translate-y-0.5 border border-white/10 flex items-center justify-center gap-3 relative overflow-hidden"
                            >
                                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 skew-y-12" />
                                <ShieldCheck className="w-5 h-5 relative z-10" />
                                <span className="relative z-10">Sign in as Demo Analyst</span>
                            </button>

                            {/* Divider */}
                            <div className="relative">
                                <div className="absolute inset-0 flex items-center">
                                    <span className="w-full border-t border-white/10" />
                                </div>
                                <div className="relative flex justify-center text-xs uppercase tracking-wider">
                                    <span className="bg-[#0f1629] px-4 text-slate-500 font-medium">Or continue with</span>
                                </div>
                            </div>

                            {/* Google Login */}
                            <div className="flex justify-center transform transition-transform hover:scale-[1.02] duration-200">
                                <GoogleLogin
                                    onSuccess={handleSuccess}
                                    onError={() => console.log('Login Failed')}
                                    theme="filled_black"
                                    size="large"
                                    text="signin_with"
                                    shape="pill"
                                    width="360"
                                    containerProps={{
                                        style: { width: '100%' }
                                    }}
                                />
                            </div>
                        </div>

                        {/* Recruiter Note */}
                        <div className="mt-8 pt-6 border-t border-white/5 text-center">
                            <p className="text-sm text-slate-500 flex items-center justify-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                Demo access available for recruiters and interviewers.
                            </p>
                        </div>
                    </div>

                    {/* Legal Footer */}
                    <p className="text-center text-xs text-slate-600 mt-8 font-medium tracking-wide opacity-60">
                        © 2024 LENDSIGHT INTELLIGENCE • ENTERPRISE ANALYTICS
                    </p>
                </div>
            </div>
        </div>
    );
}

function FooterLinks() {
    const [activeDesc, setActiveDesc] = useState<string | null>(null);

    const links = [
        {
            id: 'help',
            label: 'Help Center',
            desc: 'Explore detailed guides on credit risk modeling, interpreting ML predictions, and maximizing your portfolio analytics.',
            color: 'group-hover:bg-blue-400',
            dotColor: 'bg-slate-600'
        },
        {
            id: 'support',
            label: 'Contact Support',
            desc: 'Reach our dedicated 24/7 financial analytics support team for immediate assistance.',
            color: 'group-hover:bg-blue-400',
            dotColor: 'bg-slate-600'
        },
        {
            id: 'status',
            label: 'System Status: Operational',
            desc: 'All systems operational. 99.99% uptime maintained over the last 30 days.',
            color: 'group-hover:bg-emerald-400',
            dotColor: 'bg-emerald-500 animate-pulse'
        }
    ];

    return (
        <>
            <div className="flex items-center gap-6 text-sm text-slate-400 font-medium">
                {links.map((link) => (
                    <button
                        key={link.id}
                        onClick={() => setActiveDesc(activeDesc === link.desc ? null : link.desc)}
                        className={`hover:text-blue-400 transition-colors flex items-center gap-2 group outline-none focus:text-blue-400 ${activeDesc === link.desc ? 'text-blue-400' : ''}`}
                    >
                        <span className={`w-1.5 h-1.5 rounded-full ${link.dotColor} ${link.color} transition-colors`}></span>
                        {link.label}
                    </button>
                ))}
            </div>
            <div className="h-8">
                <p className={`text-xs text-slate-500/80 max-w-md font-light transition-all duration-300 ${activeDesc ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'}`}>
                    {activeDesc || "Select a link above to view details."}
                </p>
            </div>
        </>
    );
}
