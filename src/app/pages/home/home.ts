import { Component, OnInit, HostListener } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Posting } from '../../services/posting';

interface Post {
  id: string;
  subject: string;
  content: string;
  file: string;
  editor: string;
  active: number;
  created_at: string;
  updated_at: string;
}

interface Editor {
  id: string;
  name: string;
  lastname: string;
  active: number;
  created_at: string;
  updated_at: string;
}

interface Pagination {
  current_page: number;
  per_page: number;
  total_records: number;
  total_pages: number;
  has_next_page: boolean;
  has_previous_page: boolean;
}

interface ApiResponse {
  status: string;
  msg: string;
  data: {
    data: Post[];
    pagination: Pagination;
  };
}

interface EditorApiResponse {
  status: string;
  msg: string;
  data: {
    data: Editor[];
    pagination: Pagination;
  };
}

interface Alert {
  id: number;
  type: 'success' | 'error';
  message: string;
  show: boolean;
}

@Component({
  selector: 'app-home',
  standalone: false,
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home implements OnInit {
  posts: Post[] = [];
  editors: Editor[] = [];
  currentPage = 1;
  isLoading = false;
  isLoadingEditors = false;
  hasMorePages = true;
  postForm!: FormGroup;
  selectedFile: string | null = null;
  selectedFileName: string = '';
  isSubmitting = false;
  alerts: Alert[] = [];
  alertIdCounter = 0;
  selectedPost: Post | null = null;
  showDetailModal = false;
  showScrollTopButton = false;
  selectedFilter: string = 'Todos';
  
  // Mapeo de colores por editor
  editorColors: { [key: string]: string } = {};
  availableColors = ['juan', 'maria', 'carlos', 'ana'];
  colorIndex = 0;

  constructor(private api: Posting, private fb: FormBuilder) {}

  ngOnInit(): void {
    this.initForm();
    this.getEditors();
    this.loadPosts();
  }

  initForm() {
    this.postForm = this.fb.group({
      editor: ['', Validators.required],
      subject: ['', Validators.required],
      content: ['', Validators.required],
      file: [null]
    });
  }

  loadPosts() {
    if (this.isLoading || !this.hasMorePages) return;

    this.isLoading = true;
    this.api.getData(`posting/getall?page=${this.currentPage}`).subscribe({
      next: (response: any) => {
        const apiResponse = response as ApiResponse;
        
        if (apiResponse.status === 'success' && apiResponse.data.data) {
          const newPosts = apiResponse.data.data;
          
          // Asignar colores a nuevos editores
          newPosts.forEach(post => {
            if (!this.editorColors[post.editor]) {
              this.editorColors[post.editor] = this.availableColors[this.colorIndex % this.availableColors.length];
              this.colorIndex++;
            }
          });
          
          // Agregar nuevos posts y ordenar por fecha (más reciente primero)
          this.posts = [...this.posts, ...newPosts].sort((a, b) => {
            return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
          });
          
          this.hasMorePages = apiResponse.data.pagination.has_next_page;
          this.currentPage++;
        }
        
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading posts:', error);
        this.isLoading = false;
      }
    });
  }

  getEditors() {
    this.isLoadingEditors = true;
    this.api.getData('editor/getall').subscribe({
      next: (response: any) => {
        const apiResponse = response as EditorApiResponse;
        
        if (apiResponse.status === 'success' && apiResponse.data.data) {
          this.editors = apiResponse.data.data;
        }
        this.isLoadingEditors = false;
      },
      error: (error) => {
        console.error('Error loading editors:', error);
        this.isLoadingEditors = false;
      }
    });
  }

  getEditorFullName(editor: Editor): string {
    return `${editor.name} ${editor.lastname}`.trim();
  }

  get filteredPosts(): Post[] {
    if (this.selectedFilter === 'Todos') {
      return this.posts;
    }
    return this.posts.filter(post => post.editor === this.selectedFilter);
  }

  get uniqueEditors(): string[] {
    const editors = Array.from(new Set(this.posts.map(post => post.editor)));
    return editors.sort();
  }

  setFilter(filter: string) {
    this.selectedFilter = filter;
    console.log('Filtro seleccionado:', filter);
    console.log('Posts filtrados:', this.filteredPosts.length);
    console.log('Editores únicos en posts:', this.uniqueEditors);
  }

  showAlert(type: 'success' | 'error', message: string) {
    const alert: Alert = {
      id: this.alertIdCounter++,
      type,
      message,
      show: false
    };
    
    this.alerts.push(alert);
    
    // Trigger animation
    setTimeout(() => {
      alert.show = true;
    }, 10);
    
    // Auto hide after 5 seconds
    setTimeout(() => {
      this.hideAlert(alert.id);
    }, 5000);
  }

  hideAlert(id: number) {
    const alert = this.alerts.find(a => a.id === id);
    if (alert) {
      alert.show = false;
      // Remove from array after animation
      setTimeout(() => {
        this.alerts = this.alerts.filter(a => a.id !== id);
      }, 300);
    }
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFileName = file.name;
      const reader = new FileReader();
      reader.onload = () => {
        this.selectedFile = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  }

  removeFile() {
    this.selectedFile = null;
    this.selectedFileName = '';
    this.postForm.patchValue({ file: null });
  }

  onSubmit() {
    if (this.postForm.invalid) {
      Object.keys(this.postForm.controls).forEach(key => {
        this.postForm.get(key)?.markAsTouched();
      });
      return;
    }

    this.isSubmitting = true;
    const formData = this.postForm.value;
    
    const payload: any = {
      subject: formData.subject,
      content: formData.content,
      editor: formData.editor
    };

    // Agregar file solo si existe
    if (this.selectedFile) {
      payload.file = this.selectedFile;
    }

    this.api.createData('posting/create', [payload]).subscribe({
      next: (response: any) => {
        if (response.status === 'success') {
          // Resetear formulario y estado
          this.postForm.reset();
          this.selectedFile = null;
          this.selectedFileName = '';
          
          // Recargar posts desde el inicio
          this.posts = [];
          this.currentPage = 1;
          this.hasMorePages = true;
          this.loadPosts();
          
          // Scroll al inicio del timeline
          setTimeout(() => {
            const timeline = document.querySelector('.timeline');
            if (timeline) {
              timeline.scrollIntoView({ behavior: 'smooth' });
            }
          }, 100);
        }
        this.isSubmitting = false;
      },
      error: (error) => {
        console.error('Error creating post:', error);
        this.isSubmitting = false;
        alert('Error al crear la entrada. Por favor intente nuevamente.');
      }
    });
  }

  onCancel() {
    this.postForm.reset();
    this.selectedFile = null;
    this.selectedFileName = '';
  }

  downloadFile(base64Data: string, fileName: string = 'archivo') {
    try {
      // Crear un link temporal para descargar
      const link = document.createElement('a');
      link.href = base64Data;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Error downloading file:', error);
    }
  }

  @HostListener('window:scroll')
  onScroll() {
    const scrollPosition = window.innerHeight + window.scrollY;
    const documentHeight = document.documentElement.scrollHeight;
    
    // Cargar más cuando esté a 200px del final
    if (scrollPosition >= documentHeight - 200) {
      this.loadPosts();
    }

    // Mostrar botón de volver arriba después de scroll significativo
    this.showScrollTopButton = window.scrollY > 500;
  }

  scrollToTop() {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  getEditorColor(editor: string): string {
    return this.editorColors[editor] || 'juan';
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const months = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 
                    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    
    const day = date.getDate();
    const month = months[date.getMonth()];
    const year = date.getFullYear();
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    
    return `${day} de ${month}, ${year} - ${hours}:${minutes}`;
  }

  getEditorInitials(editor: string): string {
    return editor.split(' ').map(word => word[0]).join('').toUpperCase().substring(0, 2);
  }

  getEditorImage(editor: string): string | null {
    const editorName = editor.toLowerCase().trim().replace(/\s+/g, ' ');
    
    if (editorName.includes('gato')) {
      return 'assets/gato.png';
    } else if (editorName.includes('jirafa')) {
      return 'assets/jirafa.png';
    } else if (editorName.includes('capibara')) {
      return 'assets/capibara.png';
    }
    
    return null;
  }

  openDetailModal(post: Post) {
    this.selectedPost = post;
    this.showDetailModal = true;
    document.body.style.overflow = 'hidden';
  }

  closeDetailModal() {
    this.showDetailModal = false;
    this.selectedPost = null;
    document.body.style.overflow = 'auto';
  }

  getTruncatedContent(content: string, maxLength: number = 150): string {
    if (content.length <= maxLength) return content;
    return content.substring(0, maxLength) + '...';
  }
}
