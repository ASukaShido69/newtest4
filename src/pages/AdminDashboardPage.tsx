import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { 
  BarChart3, 
  BookOpen, 
  Users, 
  Plus, 
  Upload, 
  Download,
  Trash2,
  Edit,
  FileText,
  Activity,
  Target
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/utils';
import { Question, NewQuestion } from '@/types';

export function AdminDashboardPage() {
  const queryClient = useQueryClient();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [newQuestion, setNewQuestion] = useState<NewQuestion>({
    questionText: '',
    options: ['', '', '', ''],
    correctAnswer: 0,
    category: 'ทั่วไป',
    difficulty: 'medium',
    explanation: '',
    tags: [],
  });

  // Fetch dashboard data
  const { data: dashboard } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: api.admin.getDashboard,
  });

  // Fetch questions for management
  const { data: questions = [] } = useQuery({
    queryKey: ['admin-questions'],
    queryFn: () => api.questions.getAll(),
  });

  // Fetch categories
  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: api.categories.getAll,
  });

  // Create question mutation
  const createQuestionMutation = useMutation({
    mutationFn: api.questions.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-questions'] });
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] });
      // Reset form
      setNewQuestion({
        questionText: '',
        options: ['', '', '', ''],
        correctAnswer: 0,
        category: 'ทั่วไป',
        difficulty: 'medium',
        explanation: '',
        tags: [],
      });
    },
  });

  // CSV import mutation
  const importCsvMutation = useMutation({
    mutationFn: api.admin.importCsv,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-questions'] });
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] });
      setSelectedFile(null);
      setUploadProgress(0);
    },
  });

  // Delete question mutation
  const deleteQuestionMutation = useMutation({
    mutationFn: api.questions.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-questions'] });
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] });
    },
  });

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && (file.type === 'text/csv' || file.name.endsWith('.csv'))) {
      setSelectedFile(file);
    } else {
      alert('กรุณาเลือกไฟล์ CSV เท่านั้น');
    }
  };

  const handleImportCsv = () => {
    if (!selectedFile) return;
    
    setUploadProgress(0);
    const progressInterval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return prev;
        }
        return prev + 10;
      });
    }, 200);
    
    importCsvMutation.mutate(selectedFile, {
      onSettled: () => {
        clearInterval(progressInterval);
        setUploadProgress(100);
      },
    });
  };

  const handleCreateQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newQuestion.questionText || newQuestion.options.some(opt => !opt.trim())) {
      alert('กรุณากรอกข้อมูลให้ครบถ้วน');
      return;
    }
    
    createQuestionMutation.mutate(newQuestion);
  };

  const handleDeleteQuestion = (id: number) => {
    if (confirm('คุณแน่ใจว่าต้องการลบข้อสอบนี้?')) {
      deleteQuestionMutation.mutate(id);
    }
  };

  const updateQuestionField = (field: keyof NewQuestion, value: any) => {
    setNewQuestion(prev => ({ ...prev, [field]: value }));
  };

  const updateOption = (index: number, value: string) => {
    setNewQuestion(prev => ({
      ...prev,
      options: prev.options.map((opt, i) => i === index ? value : opt)
    }));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">ระบบจัดการ Leo Exam</h1>
          <p className="text-gray-600">จัดการข้อสอบ ผู้ใช้ และระบบสอบ</p>
        </div>

        {/* Dashboard Overview */}
        {dashboard && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">ข้อสอบทั้งหมด</CardTitle>
                <BookOpen className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{dashboard.totalQuestions}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">หมวดหมู่</CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{dashboard.totalCategories}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">การสอบทั้งหมด</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{dashboard.totalExams}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">คะแนนเฉลี่ย</CardTitle>
                <BarChart3 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{Math.round(dashboard.averageScore)}%</div>
              </CardContent>
            </Card>
          </div>
        )}

        <Tabs defaultValue="questions" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="questions">ข้อสอบ</TabsTrigger>
            <TabsTrigger value="import">นำเข้าข้อมูล</TabsTrigger>
            <TabsTrigger value="create">สร้างข้อสอบ</TabsTrigger>
            <TabsTrigger value="stats">สถิติ</TabsTrigger>
          </TabsList>

          {/* Questions Management */}
          <TabsContent value="questions" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">จัดการข้อสอบ</h2>
              <Button onClick={() => api.admin.exportCsv()} variant="outline">
                <Download className="mr-2 h-4 w-4" />
                ส่งออก CSV
              </Button>
            </div>

            <Card>
              <CardContent className="p-6">
                <div className="space-y-4">
                  {questions.map((question: Question) => (
                    <div key={question.id} className="border rounded-lg p-4 hover:bg-gray-50">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <span className="text-sm bg-primary/10 text-primary px-2 py-1 rounded">
                              {question.category}
                            </span>
                            <span className="text-sm bg-gray-100 text-gray-700 px-2 py-1 rounded">
                              {question.difficulty}
                            </span>
                          </div>
                          <h3 className="font-medium mb-2 thai-text">{question.questionText}</h3>
                          <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
                            {question.options.map((option, index) => (
                              <div key={index} className={`${index === question.correctAnswer ? 'text-green-600 font-medium' : ''}`}>
                                {String.fromCharCode(65 + index)}) {option}
                              </div>
                            ))}
                          </div>
                        </div>
                        
                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="destructive" 
                            size="sm"
                            onClick={() => handleDeleteQuestion(question.id)}
                            disabled={deleteQuestionMutation.isPending}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* CSV Import */}
          <TabsContent value="import" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>นำเข้าข้อสอบจากไฟล์ CSV</CardTitle>
                <CardDescription>
                  อัปโหลดไฟล์ CSV ที่มีข้อสอบเพื่อเพิ่มเข้าสู่ระบบ
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="csv-file">เลือกไฟล์ CSV</Label>
                  <Input
                    id="csv-file"
                    type="file"
                    accept=".csv"
                    onChange={handleFileSelect}
                    className="mt-2"
                  />
                </div>
                
                {selectedFile && (
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <p className="text-sm text-blue-800">
                      <FileText className="inline h-4 w-4 mr-1" />
                      {selectedFile.name} ({Math.round(selectedFile.size / 1024)} KB)
                    </p>
                  </div>
                )}
                
                {uploadProgress > 0 && (
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>กำลังอัปโหลด...</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <Progress value={uploadProgress} />
                  </div>
                )}
                
                <Button 
                  onClick={handleImportCsv}
                  disabled={!selectedFile || importCsvMutation.isPending}
                  className="w-full"
                >
                  <Upload className="mr-2 h-4 w-4" />
                  {importCsvMutation.isPending ? 'กำลังนำเข้า...' : 'นำเข้าข้อมูล'}
                </Button>
                
                <div className="text-sm text-gray-600">
                  <p className="font-medium mb-2">รูปแบบไฟล์ CSV:</p>
                  <code className="bg-gray-100 p-2 rounded block text-xs">
                    คำถาม,ตัวเลือกA,ตัวเลือกB,ตัวเลือกC,ตัวเลือกD,คำตอบที่ถูก(0-3),หมวดหมู่,ระดับความยาก,คำอธิบาย,แท็ก
                  </code>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Create Question */}
          <TabsContent value="create" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>สร้างข้อสอบใหม่</CardTitle>
                <CardDescription>
                  เพิ่มข้อสอบใหม่เข้าสู่ระบบ
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreateQuestion} className="space-y-6">
                  <div>
                    <Label htmlFor="question-text">คำถาม</Label>
                    <textarea
                      id="question-text"
                      value={newQuestion.questionText}
                      onChange={(e) => updateQuestionField('questionText', e.target.value)}
                      className="w-full mt-2 p-3 border rounded-md h-24 resize-none"
                      placeholder="กรอกคำถาม..."
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {newQuestion.options.map((option, index) => (
                      <div key={index}>
                        <Label htmlFor={`option-${index}`}>
                          ตัวเลือก {String.fromCharCode(65 + index)}
                          {index === newQuestion.correctAnswer && (
                            <span className="ml-2 text-green-600 text-sm">(คำตอบที่ถูก)</span>
                          )}
                        </Label>
                        <Input
                          id={`option-${index}`}
                          value={option}
                          onChange={(e) => updateOption(index, e.target.value)}
                          placeholder={`ตัวเลือก ${String.fromCharCode(65 + index)}`}
                          required
                        />
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="correct-answer">คำตอบที่ถูก</Label>
                      <select
                        id="correct-answer"
                        value={newQuestion.correctAnswer}
                        onChange={(e) => updateQuestionField('correctAnswer', parseInt(e.target.value))}
                        className="w-full mt-2 p-2 border rounded-md"
                      >
                        {newQuestion.options.map((_, index) => (
                          <option key={index} value={index}>
                            ตัวเลือก {String.fromCharCode(65 + index)}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <Label htmlFor="category">หมวดหมู่</Label>
                      <select
                        id="category"
                        value={newQuestion.category}
                        onChange={(e) => updateQuestionField('category', e.target.value)}
                        className="w-full mt-2 p-2 border rounded-md"
                      >
                        <option value="ทั่วไป">ทั่วไป</option>
                        <option value="กฎหมายตำรวจ">กฎหมายตำรวจ</option>
                        <option value="กฎหมายวิธีพิจารณาความอาญา">กฎหมายวิธีพิจารณาความอาญา</option>
                        <option value="งานสารบรรณ">งานสารบรรณ</option>
                        {categories.map(category => (
                          <option key={category.id} value={category.name}>
                            {category.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <Label htmlFor="difficulty">ระดับความยาก</Label>
                      <select
                        id="difficulty"
                        value={newQuestion.difficulty}
                        onChange={(e) => updateQuestionField('difficulty', e.target.value as 'easy' | 'medium' | 'hard')}
                        className="w-full mt-2 p-2 border rounded-md"
                      >
                        <option value="easy">ง่าย</option>
                        <option value="medium">ปานกลาง</option>
                        <option value="hard">ยาก</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="explanation">คำอธิบาย (ไม่บังคับ)</Label>
                    <textarea
                      id="explanation"
                      value={newQuestion.explanation}
                      onChange={(e) => updateQuestionField('explanation', e.target.value)}
                      className="w-full mt-2 p-3 border rounded-md h-20 resize-none"
                      placeholder="คำอธิบายเพิ่มเติม..."
                    />
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full"
                    disabled={createQuestionMutation.isPending}
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    {createQuestionMutation.isPending ? 'กำลังสร้าง...' : 'สร้างข้อสอบ'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Statistics */}
          <TabsContent value="stats" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {dashboard?.questionsByCategory && (
                <Card>
                  <CardHeader>
                    <CardTitle>ข้อสอบตามหมวดหมู่</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {Object.entries(dashboard.questionsByCategory).map(([category, count]) => (
                        <div key={category}>
                          <div className="flex justify-between mb-2">
                            <span className="font-medium">{category}</span>
                            <span className="text-sm text-gray-600">{count} ข้อ</span>
                          </div>
                          <Progress 
                            value={(count / dashboard.totalQuestions) * 100} 
                            className="h-2" 
                          />
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {dashboard?.recentScores && (
                <Card>
                  <CardHeader>
                    <CardTitle>ผลสอบล่าสุด</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {dashboard.recentScores.map((score) => (
                        <div key={score.id} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                          <div>
                            <div className="font-medium">{score.score}%</div>
                            <div className="text-sm text-gray-600">
                              {score.correctAnswers}/{score.totalQuestions} ข้อ
                            </div>
                          </div>
                          <div className="text-sm text-gray-600">
                            {score.examDate ? new Date(score.examDate).toLocaleDateString('th-TH') : ''}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}