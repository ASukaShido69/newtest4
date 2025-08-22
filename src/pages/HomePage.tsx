import React from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BookOpen, Clock, Target, BarChart3, Users, Award } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/utils';

export function HomePage() {
  const { data: questionStats } = useQuery({
    queryKey: ['question-stats'],
    queryFn: api.questions.getStats,
    retry: false,
  });

  const { data: scoreStats } = useQuery({
    queryKey: ['score-stats'],
    queryFn: api.scores.getStats,
    retry: false,
  });

  const features = [
    {
      icon: BookOpen,
      title: 'ข้อสอบครบถ้วน',
      description: 'ข้อสอบ 150 ข้อ ครอบคลุมเนื้อหาสำหรับตำรวจชั้นสัญญาบัตร',
    },
    {
      icon: Clock,
      title: 'จำกัดเวลา 3 ชั่วโมง',
      description: 'ฝึกฝนการทำข้อสอบในเวลาที่กำหนด เหมือนการสอบจริง',
    },
    {
      icon: Target,
      title: 'หมวดหมู่ครบถ้วน',
      description: 'แบ่งตามหมวดหมู่วิชา ตรวจสอบความแม่นยำในแต่ละด้าน',
    },
    {
      icon: BarChart3,
      title: 'วิเคราะห์ผลสอบ',
      description: 'ดูผลสอบรายละเอียด พร้อมสถิติและข้อแนะนำ',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-primary/10 via-white to-primary/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <div className="mb-6">
              <div className="w-20 h-20 bg-primary rounded-2xl mx-auto flex items-center justify-center mb-4">
                <BookOpen className="h-10 w-10 text-white" />
              </div>
              <h1 className="text-4xl font-bold text-gray-900 mb-4">
                Leo Exam
              </h1>
              <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
                แอปพลิเคชันฝึกสอบตำรวจชั้นสัญญาบัตร ระบบสอบจำลองที่สมจริง 
                พร้อมข้อสอบครบถ้วน 150 ข้อ ใน 3 ชั่วโมง
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link href="/exam">
                <Button size="lg" className="w-full sm:w-auto">
                  <BookOpen className="mr-2 h-5 w-5" />
                  เริ่มทำข้อสอบ
                </Button>
              </Link>
              <Link href="/results">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  <BarChart3 className="mr-2 h-5 w-5" />
                  ดูผลสอบ
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              คุณสมบัติเด่น
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              ระบบสอบออนไลน์ที่ออกแบบมาเพื่อเตรียมความพร้อมสำหรับการสอบตำรวจชั้นประทวน
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card key={index} className="text-center hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="w-12 h-12 bg-primary/10 rounded-lg mx-auto flex items-center justify-center mb-4">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <CardTitle className="text-lg">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-gray-600">
                      {feature.description}
                    </CardDescription>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>

      {/* Statistics Section */}
      {(questionStats || scoreStats) && (
        <div className="bg-white py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                สถิติระบบ
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {questionStats && (
                <Card className="text-center">
                  <CardHeader>
                    <div className="w-12 h-12 bg-blue-100 rounded-lg mx-auto flex items-center justify-center mb-4">
                      <BookOpen className="h-6 w-6 text-blue-600" />
                    </div>
                    <CardTitle className="text-2xl font-bold text-blue-600">
                      {questionStats.total}
                    </CardTitle>
                    <CardDescription>ข้อสอบทั้งหมด</CardDescription>
                  </CardHeader>
                </Card>
              )}

              {scoreStats && (
                <>
                  <Card className="text-center">
                    <CardHeader>
                      <div className="w-12 h-12 bg-green-100 rounded-lg mx-auto flex items-center justify-center mb-4">
                        <Users className="h-6 w-6 text-green-600" />
                      </div>
                      <CardTitle className="text-2xl font-bold text-green-600">
                        {scoreStats.totalExams}
                      </CardTitle>
                      <CardDescription>จำนวนการสอบ</CardDescription>
                    </CardHeader>
                  </Card>

                  <Card className="text-center">
                    <CardHeader>
                      <div className="w-12 h-12 bg-yellow-100 rounded-lg mx-auto flex items-center justify-center mb-4">
                        <Award className="h-6 w-6 text-yellow-600" />
                      </div>
                      <CardTitle className="text-2xl font-bold text-yellow-600">
                        {Math.round(scoreStats.averageScore)}%
                      </CardTitle>
                      <CardDescription>คะแนนเฉลี่ย</CardDescription>
                    </CardHeader>
                  </Card>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Quick Start Section */}
      <div className="py-12 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            พร้อมที่จะเริ่มต้นแล้วหรือยัง?
          </h2>
          <p className="text-gray-600 mb-8">
            เริ่มทำข้อสอบเพื่อทดสอบความรู้ของคุณ หรือดูผลสอบที่ผ่านมา
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/exam">
              <Button size="lg" className="w-full sm:w-auto">
                เริ่มสอบทันที
              </Button>
            </Link>
            <Link href="/results">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                ดูประวัติการสอบ
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}