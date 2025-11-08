<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

// Database configuration
define('DB_HOST', 'localhost');
define('DB_USER', 'root'); // Change to your database username
define('DB_PASSWORD', ''); // Change to your database password
define('DB_NAME', 'mathGame');

// Create database connection
function getDBConnection() {
    $conn = new mysqli(DB_HOST, DB_USER, DB_PASSWORD);
    
    if ($conn->connect_error) {
        return null;
    }
    
    // Create database if it doesn't exist
    $conn->query("CREATE DATABASE IF NOT EXISTS " . DB_NAME);
    $conn->select_db(DB_NAME);
    
    return $conn;
}

// Initialize database tables
function initializeDatabase($conn) {
    // Users table
    $usersTable = "CREATE TABLE IF NOT EXISTS users (
        id INT(11) AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )";
    
    // Scores table
    $scoresTable = "CREATE TABLE IF NOT EXISTS user_scores (
        id INT(11) AUTO_INCREMENT PRIMARY KEY,
        user_id INT(11) NOT NULL,
        score INT(11) NOT NULL,
        stage INT(11) NOT NULL,
        game_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )";
    
    // Leaderboard table
    $leaderboardTable = "CREATE TABLE IF NOT EXISTS leaderboard (
        id INT(11) AUTO_INCREMENT PRIMARY KEY,
        user_id INT(11) NOT NULL,
        username VARCHAR(50) NOT NULL,
        score INT(11) NOT NULL,
        stage INT(11) NOT NULL,
        game_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )";
    
    $conn->query($usersTable);
    $conn->query($scoresTable);
    $conn->query($leaderboardTable);
}

// Handle different API actions
$action = isset($_GET['action']) ? $_GET['action'] : 'get_question';

switch($action) {
    case 'register':
        handleRegistration();
        break;
    case 'login':
        handleLogin();
        break;
    case 'save_score':
        handleSaveScore();
        break;
    case 'get_leaderboard':
        handleGetLeaderboard();
        break;
    case 'get_user_scores':
        handleGetUserScores();
        break;
    case 'get_question':
    default:
        handleGetQuestion();
        break;
}

// User registration
function handleRegistration() {
    $input = file_get_contents('php://input');
    $data = json_decode($input, true);
    
    $username = isset($data['username']) ? trim($data['username']) : '';
    $email = isset($data['email']) ? trim($data['email']) : '';
    $password = isset($data['password']) ? $data['password'] : '';
    
    if (empty($username) || empty($email) || empty($password)) {
        echo json_encode(['success' => false, 'message' => 'All fields are required']);
        return;
    }
    
    if (strlen($password) < 6) {
        echo json_encode(['success' => false, 'message' => 'Password must be at least 6 characters']);
        return;
    }
    
    $conn = getDBConnection();
    if (!$conn) {
        echo json_encode(['success' => false, 'message' => 'Database connection failed']);
        return;
    }
    
    initializeDatabase($conn);
    
    // Check if user already exists
    $stmt = $conn->prepare("SELECT id FROM users WHERE username = ? OR email = ?");
    $stmt->bind_param("ss", $username, $email);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows > 0) {
        echo json_encode(['success' => false, 'message' => 'Username or email already exists']);
        $stmt->close();
        $conn->close();
        return;
    }
    $stmt->close();
    
    // Hash password and create user
    $hashedPassword = password_hash($password, PASSWORD_DEFAULT);
    $stmt = $conn->prepare("INSERT INTO users (username, email, password) VALUES (?, ?, ?)");
    $stmt->bind_param("sss", $username, $email, $hashedPassword);
    
    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Registration successful']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Registration failed']);
    }
    
    $stmt->close();
    $conn->close();
}

// User login
function handleLogin() {
    $input = file_get_contents('php://input');
    $data = json_decode($input, true);
    
    $username = isset($data['username']) ? trim($data['username']) : '';
    $password = isset($data['password']) ? $data['password'] : '';
    
    if (empty($username) || empty($password)) {
        echo json_encode(['success' => false, 'message' => 'Username and password are required']);
        return;
    }
    
    $conn = getDBConnection();
    if (!$conn) {
        echo json_encode(['success' => false, 'message' => 'Database connection failed']);
        return;
    }
    
    initializeDatabase($conn);
    
    // Get user data
    $stmt = $conn->prepare("SELECT id, username, email, password FROM users WHERE username = ? OR email = ?");
    $stmt->bind_param("ss", $username, $username);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows === 0) {
        echo json_encode(['success' => false, 'message' => 'Invalid username or password']);
        $stmt->close();
        $conn->close();
        return;
    }
    
    $user = $result->fetch_assoc();
    
    if (password_verify($password, $user['password'])) {
        // Return user data (without password)
        unset($user['password']);
        echo json_encode([
            'success' => true, 
            'message' => 'Login successful',
            'user' => $user
        ]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Invalid username or password']);
    }
    
    $stmt->close();
    $conn->close();
}

// Save user score
function handleSaveScore() {
    $input = file_get_contents('php://input');
    $data = json_decode($input, true);
    
    $userId = isset($data['user_id']) ? intval($data['user_id']) : 0;
    $score = isset($data['score']) ? intval($data['score']) : 0;
    $stage = isset($data['stage']) ? intval($data['stage']) : 1;
    $username = isset($data['username']) ? $data['username'] : '';
    
    if ($userId <= 0 || empty($username)) {
        echo json_encode(['success' => false, 'message' => 'Invalid user data']);
        return;
    }
    
    $conn = getDBConnection();
    if (!$conn) {
        echo json_encode(['success' => false, 'message' => 'Database connection failed']);
        return;
    }
    
    initializeDatabase($conn);
    
    // Save to user_scores
    $stmt = $conn->prepare("INSERT INTO user_scores (user_id, score, stage) VALUES (?, ?, ?)");
    $stmt->bind_param("iii", $userId, $score, $stage);
    $stmt->execute();
    $stmt->close();
    
    // Update leaderboard
    $stmt = $conn->prepare("INSERT INTO leaderboard (user_id, username, score, stage) VALUES (?, ?, ?, ?) 
                           ON DUPLICATE KEY UPDATE score = GREATEST(score, VALUES(score)), stage = GREATEST(stage, VALUES(stage))");
    $stmt->bind_param("isii", $userId, $username, $score, $stage);
    $stmt->execute();
    $stmt->close();
    
    echo json_encode(['success' => true, 'message' => 'Score saved successfully']);
    $conn->close();
}

// Get leaderboard
function handleGetLeaderboard() {
    $conn = getDBConnection();
    if (!$conn) {
        echo json_encode(['success' => false, 'message' => 'Database connection failed']);
        return;
    }
    
    initializeDatabase($conn);
    
    $result = $conn->query("SELECT username, score, stage, game_date FROM leaderboard ORDER BY score DESC, stage DESC LIMIT 10");
    $leaderboard = [];
    
    while ($row = $result->fetch_assoc()) {
        $leaderboard[] = $row;
    }
    
    echo json_encode(['success' => true, 'leaderboard' => $leaderboard]);
    $conn->close();
}

// Get user scores
function handleGetUserScores() {
    $userId = isset($_GET['user_id']) ? intval($_GET['user_id']) : 0;
    
    if ($userId <= 0) {
        echo json_encode(['success' => false, 'message' => 'Invalid user ID']);
        return;
    }
    
    $conn = getDBConnection();
    if (!$conn) {
        echo json_encode(['success' => false, 'message' => 'Database connection failed']);
        return;
    }
    
    initializeDatabase($conn);
    
    $stmt = $conn->prepare("SELECT score, stage, game_date FROM user_scores WHERE user_id = ? ORDER BY game_date DESC LIMIT 20");
    $stmt->bind_param("i", $userId);
    $stmt->execute();
    $result = $stmt->get_result();
    
    $scores = [];
    while ($row = $result->fetch_assoc()) {
        $scores[] = $row;
    }
    
    echo json_encode(['success' => true, 'scores' => $scores]);
    $stmt->close();
    $conn->close();
}

// Get question (only for authenticated users)
function handleGetQuestion() {
    $input = file_get_contents('php://input');
    $data = json_decode($input, true);
    
    $userId = isset($data['user_id']) ? intval($data['user_id']) : 0;
    $stage = isset($data['stage']) ? intval($data['stage']) : 1;
    $difficulty = isset($data['difficulty']) ? $data['difficulty'] : 'easy';
    
    // Check if user is authenticated (user_id > 0)
    if ($userId <= 0) {
        // Unauthenticated user - only allow mini games
        echo json_encode([
            'success' => false, 
            'message' => 'Please login to play the main game',
            'authenticated' => false
        ]);
        return;
    }
    
    // Authenticated user - fetch from Banana API
    $bananaApiUrl = "https://marcconrad.com/uob/banana/api.php";
    
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $bananaApiUrl);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_TIMEOUT, 10);
    
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    
    if ($httpCode === 200 && $response) {
        $apiData = json_decode($response, true);
        
        if ($apiData && isset($apiData['question']) && isset($apiData['solution'])) {
            $question = formatQuestion($apiData, $stage, $difficulty);
            
            echo json_encode([
                'success' => true,
                'question' => $question,
                'authenticated' => true
            ]);
            return;
        }
    }
    
    // Fallback for authenticated users if API fails
    $fallbackQuestion = generateFallbackQuestion($stage, $difficulty);
    
    echo json_encode([
        'success' => true,
        'question' => $fallbackQuestion,
        'authenticated' => true
    ]);
}

// Function to format the question from the Banana API
function formatQuestion($apiData, $stage, $difficulty) {
    $question = $apiData['question'];
    $solution = $apiData['solution'];
    
    if (filter_var($question, FILTER_VALIDATE_URL)) {
        return [
            'image' => $question,
            'answer' => $solution,
            'bananas' => $solution
        ];
    } else {
        $bananaCount = substr_count($question, 'banana');
        $text = str_replace('banana', '🍌', $question);
        
        return [
            'text' => $text,
            'answer' => $solution,
            'bananas' => $solution
        ];
    }
}

// Function to generate a fallback question
function generateFallbackQuestion($stage, $difficulty) {
    switch($stage) {
        case 1:
            $num1 = rand(1, 10);
            $num2 = rand(1, 10);
            if (rand(0, 1)) {
                $text = "$num1 + 🍌 = " . ($num1 + $num2);
                $answer = $num2;
            } else {
                $text = ($num1 + $num2) . " - 🍌 = $num1";
                $answer = $num2;
            }
            break;
            
        case 2:
            $factor1 = rand(1, 5);
            $factor2 = rand(1, 5);
            if (rand(0, 1)) {
                $text = "$factor1 × 🍌 = " . ($factor1 * $factor2);
                $answer = $factor2;
            } else {
                $text = ($factor1 * $factor2) . " ÷ 🍌 = $factor1";
                $answer = $factor2;
            }
            break;
            
        case 3:
            $numerator = rand(1, 5);
            $denominator = rand(2, 5);
            $text = "🍌/$denominator = " . ($numerator/$denominator);
            $answer = $numerator;
            break;
            
        case 4:
            $x = rand(1, 5);
            $coefficient = rand(1, 3);
            $constant = rand(1, 5);
            $text = $coefficient . "🍌 + $constant = " . ($coefficient * $x + $constant);
            $answer = $x;
            break;
            
        case 5:
            $a = rand(1, 5);
            $b = rand(1, 5);
            $c = rand(1, 5);
            $text = "🍌 + $a × $b = " . ($a * $b + $c);
            $answer = $c;
            break;
            
        default:
            $num1 = rand(1, 10);
            $num2 = rand(1, 10);
            $text = "$num1 + 🍌 = " . ($num1 + $num2);
            $answer = $num2;
            break;
    }
    
    return [
        'text' => $text,
        'answer' => $answer,
        'bananas' => $answer
    ];
}
?>