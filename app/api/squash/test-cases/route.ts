import { NextRequest, NextResponse } from 'next/server';

const SQUASH_BASE_URL = 'https://demo.squashtest.org/squash/api/rest/latest';
const SQUASH_AUTH_TOKEN = 'eyJhbGciOiJIUzUxMiJ9.eyJzdWIiOiIyIiwidXVpZCI6Ijk3YWE4NTgwLTliMDItNDJkMi1iOGIxLTMyNTYxNjhkMzNmNSIsInBlcm1pc3Npb25zIjoiUkVBRF9XUklURSIsImlhdCI6MTc1OTA4NTE2OSwiZXhwIjoxNzkwNTUzNjAwfQ.B5_E2UcHii_84vNMLbsxEdZRkNhC2weG3rZyR_-k1shKNY6Cz0enkoFgod97RbOVajSqkOUZpuyTcxC6Ma5TOA';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = searchParams.get('page') || '1';
    const size = searchParams.get('size') || '10';
    const fields = searchParams.get('fields') || 'name,reference,script,charter,session_duration';
    const folderId = searchParams.get('folderId');

    let url = `${SQUASH_BASE_URL}/test-cases?page=${page}&size=${size}&fields=${fields}`;

    // if folderId is passed, filter by folder
    if (folderId) {
      url = `${SQUASH_BASE_URL}/test-case-folders/${folderId}/test-cases?page=${page}&size=${size}&fields=${fields}`;
    }

   const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${SQUASH_AUTH_TOKEN}`,
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching test cases:', error);
    return NextResponse.json(
      { error: 'Failed to fetch test cases' },
      { status: 500 }
    );
  }
}