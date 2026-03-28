'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import ResponsiveLayout from '@/app/components/layouts/ResponsiveLayout';
import  ResultContainer from '@/app/screening/result/components/ResultContainer';
import { QuizAnswer } from '@/app/screening/quiz/components/QuizContainer';

// TODO: ganti dengan store/context/localStorage sesuai setup project
const getMockAnswers = (): QuizAnswer[] =>
    Array.from({ length: 20 }, (_, i) => ({
        questionIndex: i,
        answer: Math.random() > 0.5 ? 'ya' : 'tidak',
    }));

const Page = () => {
    const router = useRouter();

    // Ambil answers dari store/localStorage — sesuaikan dengan setup lo
    // Contoh: const answers = useScreeningStore(s => s.answers);
    const answers = getMockAnswers();

    const handleRetake = () => {
        router.push('/screening/quiz');
    };

    return (
        <ResponsiveLayout>
            <main className="flex items-center justify-center w-full py-6">
                <ResultContainer
                    answers={answers}
                    onRetake={handleRetake}
                />
            </main>
        </ResponsiveLayout>
    );
};

export default Page;