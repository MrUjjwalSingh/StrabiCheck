import { NextRequest, NextResponse } from 'next/server';

interface ScreeningData {
  analysisResult: {
    isMisaligned: boolean;
    direction: string;
    magnitude: number;
  };
  timestamp: string;
  userAgent?: string;
  sessionId?: string;
}

interface ApiResponse {
  status: 'success' | 'error';
  message?: string;
  data?: any;
}

export async function POST(request: NextRequest) {
  try {
    const data: ScreeningData = await request.json();

    // Validate required fields
    if (!data.analysisResult || !data.timestamp) {
      return NextResponse.json(
        {
          status: 'error',
          message: 'Missing required fields: analysisResult, timestamp',
        } as ApiResponse,
        { status: 400 }
      );
    }

    // Validate analysis result structure
    if (
      typeof data.analysisResult.isMisaligned !== 'boolean' ||
      !data.analysisResult.direction ||
      typeof data.analysisResult.magnitude !== 'number'
    ) {
      return NextResponse.json(
        {
          status: 'error',
          message: 'Invalid analysisResult structure',
        } as ApiResponse,
        { status: 400 }
      );
    }

    // Anonymize the data (remove any potential PII)
    const anonymizedData = {
      isMisaligned: data.analysisResult.isMisaligned,
      direction: data.analysisResult.direction,
      magnitude: data.analysisResult.magnitude,
      timestamp: data.timestamp,
      // You could add date bucketing instead of exact timestamp
      date: new Date(data.timestamp).toISOString().split('T')[0],
    };

    // TODO: Implement database storage
    // Example with Supabase, MongoDB, or Firebase:
    // const { data: insertedData, error } = await supabase
    //   .from('screening_results')
    //   .insert([anonymizedData]);
    //
    // if (error) throw error;

    console.log('✅ Anonymized Screening Data Recorded:', anonymizedData);

    return NextResponse.json(
      {
        status: 'success',
        message: 'Screening data recorded successfully',
        data: {
          recordedAt: new Date().toISOString(),
          recordId: `rec_${Date.now()}`, // Mock record ID
        },
      } as ApiResponse,
      { status: 200 }
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    console.error('❌ Error recording screening data:', errorMessage);

    return NextResponse.json(
      {
        status: 'error',
        message: 'Failed to record screening data',
      } as ApiResponse,
      { status: 500 }
    );
  }
}

export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Credentials': 'true',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,OPTIONS,PATCH,DELETE,POST,PUT',
      'Access-Control-Allow-Headers':
        'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version',
    },
  });
}
