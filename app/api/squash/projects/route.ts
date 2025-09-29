import { SquashApiError } from '@/lib/squash-api';
import { NextRequest, NextResponse } from 'next/server';

const SQUASH_BASE_URL = 'https://demo.squashtest.org/squash/api/rest/latest';
const SQUASH_AUTH_TOKEN = 'eyJhbGciOiJIUzUxMiJ9.eyJzdWIiOiIyIiwidXVpZCI6Ijk3YWE4NTgwLTliMDItNDJkMi1iOGIxLTMyNTYxNjhkMzNmNSIsInBlcm1pc3Npb25zIjoiUkVBRF9XUklURSIsImlhdCI6MTc1OTA4NTE2OSwiZXhwIjoxNzkwNTUzNjAwfQ.B5_E2UcHii_84vNMLbsxEdZRkNhC2weG3rZyR_-k1shKNY6Cz0enkoFgod97RbOVajSqkOUZpuyTcxC6Ma5TOA';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = searchParams.get('page') || '0';
    const size = searchParams.get('size') || '10';

    const response = await fetch(
      `${SQUASH_BASE_URL}/projects?page=${page}&size=${size}`,
      {
        headers: {
          'Authorization': `Bearer ${SQUASH_AUTH_TOKEN}`,
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      throw new SquashApiError(`HTTP error! status: ${response.status}`, response.status);
    }

    const squashData = await response.json();
    const data = {
      data: squashData._embedded?.projects || [],
      page: squashData.page || {},
    };
    
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching projects:', error);
    return NextResponse.json(
      { error: 'Failed to fetch projects' },
      { status: 500 }
    );
  }
}