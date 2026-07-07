# Company Admin Registration System - Implementation Guide

## Overview
A complete token-based company admin registration system where HR creates companies and issues secure invitations to company admins who can then self-register with their own credentials.

## Workflow

```
┌─────────────────────────────────────────────────────────────────┐
│                    COMPANY ADMIN REGISTRATION FLOW              │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  1. HR Creates Company                                           │
│     └─→ System stores company details                            │
│                                                                  │
│  2. HR Generates Invitation                                      │
│     └─→ System generates secure UUID token                       │
│     └─→ Token expires in 7 days                                  │
│     └─→ Email sent with invite link                              │
│                                                                  │
│  3. User Receives Email                                          │
│     └─→ Contains link: /accept-invite/{token}                    │
│                                                                  │
│  4. User Clicks Link                                             │
│     └─→ Token validated                                          │
│     └─→ Company details displayed (read-only)                    │
│                                                                  │
│  5. User Sets Credentials                                        │
│     ├─→ Username (3-50 chars, unique)                            │
│     ├─→ Password (8+ chars, required)                            │
│     └─→ Email (pre-filled from invitation)                       │
│                                                                  │
│  6. Account Created                                              │
│     ├─→ CompanyAdmin user created with COMPANY_ADMIN role        │
│     ├─→ Permissions assigned (VIEW_COMPANY_DETAILS)              │
│     ├─→ Token marked as USED                                     │
│     └─→ Confirmation email sent                                  │
│                                                                  │
│  7. User Logs In                                                 │
│     └─→ Uses username & password to log in                       │
│     └─→ Receives JWT token                                       │
│                                                                  │
│  8. Access Dashboard                                             │
│     └─→ Sees only their company details                          │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

## Backend Architecture

### 1. Entities

#### Invitation
```java
@Entity
public class Invitation {
    @Id
    private Long id;
    
    @Column(unique = true)
    private String token;  // UUID, secure
    
    @ManyToOne
    private Company company;
    
    private String email;  // Invitee email
    
    @Enumerated(EnumType.STRING)
    private InvitationStatus status;  // PENDING, USED, EXPIRED
    
    private LocalDateTime createdAt;
    private LocalDateTime expiresAt;  // 7 days
    private LocalDateTime acceptedAt;
    
    private String createdByUserId;  // HR who created
}
```

#### CompanyAdmin
```java
@Entity
public class CompanyAdmin extends AppUser {
    private String firstName;
    private String lastName;
    private String email;
    
    @ManyToOne
    private Company company;  // The company they admin
}
```

### 2. Repositories

- `InvitationRepository` - Find by token, email, status
- `CompanyAdminRepository` - Find by username, email, company

### 3. Services

#### InvitationService
```java
interface InvitationService {
    Invitation generateInvitation(Long companyId, String email, Long hrUserId);
    InvitationValidationResponseDTO validateInvitation(String token);
    Invitation findByToken(String token);
    void markAsUsed(String token);
}
```

#### CompanyAdminService
```java
interface CompanyAdminService {
    CompanyAdmin createFromInvitation(String token, String username, String password);
    CompanyAdminResponseDTO getMyCompanyDetails(Long companyAdminUserId);
    CompanyAdmin findByUsername(String username);
}
```

### 4. API Endpoints

#### Generate Invitation (HR Only)
```
POST /finsecure/hr/company-admin/invite
Authorization: Bearer {JWT_TOKEN}

Request Body:
{
    "companyId": 1,
    "email": "admin@company.com"
}

Response:
{
    "success": true,
    "message": "Invitation sent successfully to admin@company.com",
    "invitationToken": "550e8400-e29b-41d4-a716-446655440000",
    "email": "admin@company.com",
    "companyId": 1,
    "expiresAt": "2024-05-29T10:00:00"
}
```

#### Validate Invitation (Public)
```
GET /finsecure/public/company-admin/validate-invite/{token}

Response:
{
    "token": "550e8400-e29b-41d4-a716-446655440000",
    "email": "admin@company.com",
    "companyId": 1,
    "companyName": "ICICI Bank",
    "companyCode": "ICICI-001",
    "restrictsInvestment": false,
    "companyStatus": "ACTIVE",
    "message": "Invitation is valid. Please set your credentials..."
}
```

#### Accept Invitation & Register (Public)
```
POST /finsecure/public/company-admin/accept-invite

Request Body:
{
    "token": "550e8400-e29b-41d4-a716-446655440000",
    "username": "admin_icici",
    "password": "SecurePassword123"
}

Response:
{
    "success": true,
    "message": "Registration successful! You can now log in.",
    "userId": 5,
    "username": "admin_icici",
    "email": "admin@company.com",
    "role": "COMPANY_ADMIN",
    "companyId": 1,
    "companyName": "ICICI Bank",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### Get Company Details (Company Admin Only)
```
GET /finsecure/company-admin/company-details
Authorization: Bearer {JWT_TOKEN}

Response:
{
    "userId": 5,
    "username": "admin_icici",
    "firstName": "Rajesh",
    "lastName": "Kumar",
    "email": "admin@company.com",
    "companyId": 1,
    "companyName": "ICICI Bank",
    "companyCode": "ICICI-001",
    "role": "COMPANY_ADMIN"
}
```

## Frontend Architecture

### Pages

#### 1. AcceptInvitation.jsx
- **Route**: `/accept-invite/:token`
- **Step 1**: Validate token & display company details
- **Step 2**: Set username and password
- **Features**:
  - Read-only company details display
  - Form validation
  - Password confirmation
  - Error handling
  - Auto-login after registration

#### 2. GenerateCompanyAdminInvite.jsx
- **Route**: `/generate-company-admin-invite`
- **Access**: HR/ADMIN only
- **Features**:
  - Company dropdown selector
  - Email input
  - Form validation
  - Displays invitation token & expiry
  - Email confirmation message

#### 3. CompanyAdminDashboard.jsx
- **Route**: `/company-admin/dashboard`
- **Access**: COMPANY_ADMIN only
- **Features**:
  - Display user profile
  - Display company details (read-only)
  - Refresh button
  - Logout button
  - Information cards

## Key Features

### Security
- ✅ Secure UUID token generation
- ✅ 7-day token expiry
- ✅ One-time use tokens (marked as USED)
- ✅ Password requirements (8+ chars)
- ✅ Role-based access control
- ✅ JWT token authentication
- ✅ Email validation

### Data Integrity
- ✅ Unique username requirement
- ✅ Company-admin one-to-one relationship
- ✅ Token-to-user creation atomicity
- ✅ Permission assignment on creation

### User Experience
- ✅ Clear 2-step registration flow
- ✅ Email notifications at each stage
- ✅ Detailed error messages
- ✅ Responsive UI
- ✅ Company details confirmation before registration

## Permissions

### COMPANY_ADMIN Role
- `VIEW_COMPANY_DETAILS` - Can view their company information

### HR Role
- Can generate invitations
- Can view invitations sent
- Existing HR permissions preserved

## Implementation Checklist

### Backend Components
- [x] Invitation entity and repository
- [x] CompanyAdmin entity and repository
- [x] InvitationService and implementation
- [x] CompanyAdminService and implementation
- [x] API endpoints with validation
- [x] Email service integration
- [x] Permission seeding
- [x] DTOs for request/response
- [x] Error handling and validation

### Frontend Components
- [x] AcceptInvitation page with 2 steps
- [x] Company details display
- [x] Password registration form
- [x] CompanyAdminDashboard
- [x] GenerateCompanyAdminInvite page
- [x] Form validation
- [x] Error handling
- [x] Loading states

## How to Use

### For HR Users

1. **Create Company** (existing feature)
   - Company is created in the system

2. **Generate Invitation**
   - Navigate to `/generate-company-admin-invite`
   - Select the company
   - Enter company admin email
   - Click "Generate & Send Invitation"
   - Email is sent to the recipient

### For Company Admin Users

1. **Receive Invitation Email**
   - Email contains link: `{frontend_url}/accept-invite/{token}`

2. **Click Invitation Link**
   - Validates token
   - Displays company details (read-only)

3. **Review Company Details**
   - Company name
   - Company code
   - Investment restrictions status
   - Company status

4. **Click "Continue to Registration"**
   - Proceeds to Step 2

5. **Set Credentials**
   - Enter unique username
   - Enter password (8+ chars)
   - Confirm password
   - Click "Complete Registration"

6. **Auto-Login**
   - JWT token generated
   - User logged in automatically
   - Redirected to login page (can log in normally after)

7. **Access Dashboard**
   - Navigate to `/company-admin/dashboard`
   - View profile and company details
   - Can only see their company data

## Configuration

### Environment Variables Needed
```
finsecure.frontend.url=http://localhost:3000  # Frontend URL for invitation links
```

### Email Configuration
- Ensure `JavaMailSender` is configured
- Email from address: `hr@finsecure.com`
- SMTP settings in `application.properties`

### Permissions to Seed
- `VIEW_COMPANY_DETAILS` - For COMPANY_ADMIN role

## Testing the Flow

### Test Case 1: Generate Invitation
```bash
curl -X POST http://localhost:8080/finsecure/hr/company-admin/invite \
  -H "Authorization: Bearer {HR_JWT_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "companyId": 1,
    "email": "test@company.com"
  }'
```

### Test Case 2: Validate Token
```bash
curl http://localhost:8080/finsecure/public/company-admin/validate-invite/{token}
```

### Test Case 3: Accept Invitation
```bash
curl -X POST http://localhost:8080/finsecure/public/company-admin/accept-invite \
  -H "Content-Type: application/json" \
  -d '{
    "token": "{invitation_token}",
    "username": "newadmin",
    "password": "SecurePass123"
  }'
```

### Test Case 4: Get Company Details
```bash
curl http://localhost:8080/finsecure/company-admin/company-details \
  -H "Authorization: Bearer {COMPANY_ADMIN_JWT_TOKEN}"
```

## Future Enhancements

1. **Token Expiry Management**
   - Scheduler to mark expired tokens
   - UI to request new invitation

2. **Company Admin Management**
   - Update profile information
   - Change password
   - View company statistics

3. **Audit Logging**
   - Log invitation generation
   - Log registration completion
   - Log company details access

4. **Multi-Language Support**
   - Email templates in multiple languages
   - UI localization

5. **Two-Factor Authentication**
   - OTP verification
   - SMS/Email confirmation

## Support & Troubleshooting

### Issue: Invitation token not working
- Check token hasn't expired (7 days)
- Verify token is being passed correctly
- Check token status (should be PENDING)

### Issue: Email not sent
- Verify JavaMailSender is configured
- Check email address is valid
- Check application logs for SMTP errors

### Issue: Company Admin can't see other data
- Verify COMPANY_ADMIN role is assigned
- Check only VIEW_COMPANY_DETAILS permission is present
- Verify user company_id matches accessed company_id

---

**Version**: 1.0  
**Last Updated**: May 2024  
**Status**: Production Ready
