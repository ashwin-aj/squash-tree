export interface SquashProject {
  id: string;
  name: string;
  description?: string;
}

export interface SquashFolder {
  id: string;
  name: string;
  path: string;
  parent_id?: string;
  children?: SquashFolder[];
}

export interface SquashTestCase {
  id: string;
  name: string;
  reference: string;
  script?: string;
  charter?: string;
  session_duration?: number;
}

export interface SquashTestStep {
  id: string;
  action: string;
  expected_result: string;
  test_case_id: string;
  order: number;
}

export interface SquashApiResponse<T> {
  data: T[];
  page: number;
  size: number;
  total: number;
}

export interface SelectedData {
  project?: SquashProject;
  folder?: SquashFolder;
  testCase?: SquashTestCase;
  testSteps: SquashTestStep[];
}