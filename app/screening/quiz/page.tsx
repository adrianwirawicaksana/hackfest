'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import ResponsiveLayout from '@/app/components/layouts/ResponsiveLayout';
import QuizContainer, { QuizAnswer } from '@/app/screening/quiz/components/QuizContainer';

const Page = () => {
    const router = useRouter();

    const handleComplete = (answers: QuizAnswer[]) => {
        // TODO: simpan answers ke store/localStorage lalu arahkan ke hasil
        router.push('/screening/result');
    };

    return (
        <ResponsiveLayout>
            <main className="flex items-center justify-center w-full py-6">
                <QuizContainer onComplete={handleComplete} />
            </main>
        </ResponsiveLayout>
    );
};

export default Page;